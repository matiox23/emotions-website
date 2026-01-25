"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import {
  crearExamen,
  CrearPreguntaDTO,
  CrearOpcionRespuestaDTO,
} from "@/services/createExam";

export default function CrearExamenForm() {
  const [titulo, setTitulo] = useState<string>("");
  const [descripcion, setDescripcion] = useState<string>("");
  const [preguntas, setPreguntas] = useState<CrearPreguntaDTO[]>([
    { texto: "", opciones_respuesta: [{ texto: "", es_correcta: false }] },
  ]);
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [success, setSuccess] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const createEmptyPregunta = (): CrearPreguntaDTO => ({
    texto: "",
    opciones_respuesta: [{ texto: "", es_correcta: false }],
  });

  const createEmptyOpcion = (): CrearOpcionRespuestaDTO => ({
    texto: "",
    es_correcta: false,
  });

  const handleAddPregunta = () => {
    setPreguntas([...preguntas, createEmptyPregunta()]);
  };

  const handlePreguntaChange = (index: number, value: string) => {
    const updatedPreguntas = [...preguntas];
    updatedPreguntas[index].texto = value;
    setPreguntas(updatedPreguntas);
  };

  const handleAddOption = (index: number) => {
    const updatedPreguntas = [...preguntas];
    updatedPreguntas[index].opciones_respuesta.push(createEmptyOpcion());
    setPreguntas(updatedPreguntas);
  };

  const handleOptionChange = (
    preguntaIndex: number,
    opcionIndex: number,
    field: keyof CrearOpcionRespuestaDTO,
    value: string | boolean
  ) => {
    const updatedPreguntas = [...preguntas];
    updatedPreguntas[preguntaIndex].opciones_respuesta[opcionIndex][field] =
      value as never;
    setPreguntas(updatedPreguntas);
  };

  const handleCorrectOptionChange = (
    preguntaIndex: number,
    opcionIndex: number
  ) => {
    const updatedPreguntas = [...preguntas];
    updatedPreguntas[preguntaIndex].opciones_respuesta = updatedPreguntas[
      preguntaIndex
    ].opciones_respuesta.map((opcion, index) => ({
      ...opcion,
      es_correcta: index === opcionIndex, // Solo esta opción será correcta
    }));
    setPreguntas(updatedPreguntas);
  };

  const handleDeletePregunta = (index: number) => {
    setPreguntas(preguntas.filter((_, i) => i !== index));
  };

  const handleDeleteOption = (preguntaIndex: number, opcionIndex: number) => {
    const updatedPreguntas = [...preguntas];
    updatedPreguntas[preguntaIndex].opciones_respuesta = updatedPreguntas[
      preguntaIndex
    ].opciones_respuesta.filter((_, i) => i !== opcionIndex);
    setPreguntas(updatedPreguntas);
  };

  const validateFields = () => {
    const fieldErrors: Record<string, boolean> = {};

    if (!titulo.trim()) fieldErrors.titulo = true;
    if (!descripcion.trim()) fieldErrors.descripcion = true;

    preguntas.forEach((pregunta, preguntaIndex) => {
      if (!pregunta.texto.trim())
        fieldErrors[`pregunta-${preguntaIndex}`] = true;

      // Validar que haya al menos una opción marcada como correcta
      const hasCorrectOption = pregunta.opciones_respuesta.some(
        (opcion) => opcion.es_correcta
      );
      if (!hasCorrectOption) {
        fieldErrors[`pregunta-${preguntaIndex}-sin-correcta`] = true;
      }

      pregunta.opciones_respuesta.forEach((opcion, opcionIndex) => {
        if (!opcion.texto.trim())
          fieldErrors[`pregunta-${preguntaIndex}-opcion-${opcionIndex}`] = true;
      });
    });

    setErrors(fieldErrors);
    return Object.keys(fieldErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSuccess(false);

    if (!validateFields()) {
      return;
    }

    setIsLoading(true);
    try {
      const examenData = { titulo, descripcion, preguntas };
      await crearExamen(examenData);
      setSuccess(true);
      setTitulo("");
      setDescripcion("");
      setPreguntas([createEmptyPregunta()]);
    } catch (err: any) {
      setErrors({ general: true });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center bg-gradient-to-br p-4 min-h-screen"
    >
      <Card className="w-full max-w-3xl">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">
            Crear Nuevo Examen
          </CardTitle>
        </CardHeader>
        <CardContent>
          {success && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-green-500 text-center mb-4"
            >
              ¡Examen creado con éxito!
            </motion.div>
          )}
          {errors.general && (
            <div className="text-red-500 bg-red-100 border border-red-300 rounded p-2 mb-4">
              Error al crear el examen. Verifica los campos.
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <Label htmlFor="titulo">Título del Examen</Label>
                <Input
                  id="titulo"
                  type="text"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  className={errors.titulo ? "border-red-500" : ""}
                  minLength={3}
                />
                {errors.titulo && (
                  <p className="text-red-500 text-sm">
                    Este campo es obligatorio.
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="descripcion">Descripción</Label>
                <Input
                  id="descripcion"
                  type="text"
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  className={errors.descripcion ? "border-red-500" : ""}
                  minLength={3}
                />
                {errors.descripcion && (
                  <p className="text-red-500 text-sm">
                    Este campo es obligatorio.
                  </p>
                )}
              </div>
              {preguntas.map((pregunta, preguntaIndex) => (
                <div key={preguntaIndex} className="border-t pt-4 relative">
                  <div className="flex items-center justify-between">
                    <Label className="font-bold">
                      Pregunta {preguntaIndex + 1}
                    </Label>

                    <Button
                      type="button"
                      onClick={() => handleDeletePregunta(preguntaIndex)}
                      className="bg-red-500 text-white hover:bg-red-600 py-1 px-2 rounded-md text-sm mb-2"
                    >
                      Eliminar Pregunta
                    </Button>
                  </div>
                  <Input
                    minLength={3}
                    type="text"
                    value={pregunta.texto}
                    onChange={(e) =>
                      handlePreguntaChange(preguntaIndex, e.target.value)
                    }
                    className={
                      errors[`pregunta-${preguntaIndex}`]
                        ? "border-red-500"
                        : ""
                    }
                  />
                  {errors[`pregunta-${preguntaIndex}`] && (
                    <p className="text-red-500 text-sm">
                      Este campo es obligatorio.
                    </p>
                  )}
                  {errors[`pregunta-${preguntaIndex}-sin-correcta`] && (
                    <p className="text-red-500 text-sm">
                      Debe marcar al menos una opción como correcta.
                    </p>
                  )}
                  {pregunta.opciones_respuesta.map((opcion, opcionIndex) => (
                    <div
                      key={opcionIndex}
                      className={`flex items-center justify-between space-x-2 mt-2 ${
                        opcion.es_correcta ? "bg-green-100" : ""
                      }`}
                    >
                      <Input
                        minLength={3}
                        type="text"
                        placeholder="Opción de respuesta"
                        value={opcion.texto}
                        onChange={(e) =>
                          handleOptionChange(
                            preguntaIndex,
                            opcionIndex,
                            "texto",
                            e.target.value
                          )
                        }
                        className={
                          errors[
                            `pregunta-${preguntaIndex}-opcion-${opcionIndex}`
                          ]
                            ? "border-red-500"
                            : ""
                        }
                      />
                      <div className="flex items-center space-x-2">
                        <Label className="text-sm">Correcta</Label>
                        <Input
                          type="checkbox"
                          checked={opcion.es_correcta}
                          onChange={() =>
                            handleCorrectOptionChange(
                              preguntaIndex,
                              opcionIndex
                            )
                          }
                        />
                      </div>
                      <Button
                        type="button"
                        onClick={() =>
                          handleDeleteOption(preguntaIndex, opcionIndex)
                        }
                        className="bg-red-500 text-white hover:bg-red-600 py-1 px-2 rounded-md text-sm"
                      >
                        Eliminar Opción
                      </Button>
                    </div>
                  ))}
                  <Button
                    type="button"
                    onClick={() => handleAddOption(preguntaIndex)}
                    className="mt-2 bg-gray-100 text-black hover:bg-gray-200 rounded-md py-2 px-4"
                  >
                    Agregar Opción
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                onClick={handleAddPregunta}
                className="mt-4 bg-blue-500 text-white hover:bg-blue-600 rounded-md py-2 px-4 mx-auto"
              >
                Agregar Pregunta
              </Button>
              <Button
                type="submit"
                className="mt-4 bg-blue-600 text-white hover:bg-blue-700 rounded-md py-2 px-4 flex items-center justify-center mx-auto"
                disabled={isLoading}
              >
                {isLoading ? "Creando..." : "Crear Examen"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
