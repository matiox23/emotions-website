"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldError,
  FieldSet,
  FieldLegend,
} from "@/components/ui/field";
import { cn } from "@/lib/utils";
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
    } catch {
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
      className="flex flex-col items-center p-4 min-h-screen"
    >
      <Card className="w-full max-w-3xl">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">
            Crear Nuevo Examen
          </CardTitle>
        </CardHeader>
        <CardContent>
          {success && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Alert variant="success" className="mb-4">
                <AlertDescription>¡Examen creado con éxito!</AlertDescription>
              </Alert>
            </motion.div>
          )}
          {errors.general && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>
                Error al crear el examen. Verifica los campos.
              </AlertDescription>
            </Alert>
          )}
          <form onSubmit={handleSubmit}>
            <div className="flex flex-col gap-4">
              <FieldGroup>
                <Field data-invalid={errors.titulo}>
                  <FieldLabel htmlFor="titulo">Título del Examen</FieldLabel>
                  <Input
                    id="titulo"
                    type="text"
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                    aria-invalid={errors.titulo}
                    minLength={3}
                  />
                  {errors.titulo && (
                    <FieldError>Este campo es obligatorio.</FieldError>
                  )}
                </Field>
                <Field data-invalid={errors.descripcion}>
                  <FieldLabel htmlFor="descripcion">Descripción</FieldLabel>
                  <Input
                    id="descripcion"
                    type="text"
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                    aria-invalid={errors.descripcion}
                    minLength={3}
                  />
                  {errors.descripcion && (
                    <FieldError>Este campo es obligatorio.</FieldError>
                  )}
                </Field>
              </FieldGroup>
              {preguntas.map((pregunta, preguntaIndex) => (
                <FieldSet key={preguntaIndex} className="border-t pt-4 gap-3">
                  <div className="flex items-center justify-between">
                    <FieldLegend variant="label">
                      Pregunta {preguntaIndex + 1}
                    </FieldLegend>

                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeletePregunta(preguntaIndex)}
                      className="mb-2"
                    >
                      Eliminar Pregunta
                    </Button>
                  </div>
                  <Field
                    data-invalid={errors[`pregunta-${preguntaIndex}`]}
                  >
                    <Input
                      minLength={3}
                      type="text"
                      value={pregunta.texto}
                      onChange={(e) =>
                        handlePreguntaChange(preguntaIndex, e.target.value)
                      }
                      aria-invalid={errors[`pregunta-${preguntaIndex}`]}
                    />
                    {errors[`pregunta-${preguntaIndex}`] && (
                      <FieldError>Este campo es obligatorio.</FieldError>
                    )}
                    {errors[`pregunta-${preguntaIndex}-sin-correcta`] && (
                      <FieldError>
                        Debe marcar al menos una opción como correcta.
                      </FieldError>
                    )}
                  </Field>
                  {pregunta.opciones_respuesta.map((opcion, opcionIndex) => (
                    <div
                      key={opcionIndex}
                      className={cn(
                        "flex items-center justify-between gap-2 mt-2 p-2 rounded-md",
                        opcion.es_correcta && "bg-success/10"
                      )}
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
                        aria-invalid={
                          errors[
                            `pregunta-${preguntaIndex}-opcion-${opcionIndex}`
                          ]
                        }
                      />
                      <Label className="flex items-center gap-2 whitespace-nowrap text-sm">
                        <Checkbox
                          checked={opcion.es_correcta}
                          onCheckedChange={() =>
                            handleCorrectOptionChange(
                              preguntaIndex,
                              opcionIndex
                            )
                          }
                        />
                        Correcta
                      </Label>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() =>
                          handleDeleteOption(preguntaIndex, opcionIndex)
                        }
                      >
                        Eliminar Opción
                      </Button>
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => handleAddOption(preguntaIndex)}
                    className="mt-2"
                  >
                    Agregar Opción
                  </Button>
                </FieldSet>
              ))}
              <Button
                type="button"
                variant="outline"
                onClick={handleAddPregunta}
                className="mt-4 mx-auto"
              >
                Agregar Pregunta
              </Button>
              <Button
                type="submit"
                className="mt-4 mx-auto"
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
