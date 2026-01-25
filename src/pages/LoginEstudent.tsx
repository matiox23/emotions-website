import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaUserTie,
  FaGenderless,
} from "react-icons/fa";
import { Eye, EyeOff } from "lucide-react";
import { motion } from "framer-motion";
import { registerUser, UserRegistrationData } from "@/services/register";

const Register: React.FC = () => {
  const [formData, setFormData] = useState({
    name: "",
    lastName: "",
    email: "",
    sexo: "",
    tipo_usuario: "",
    password: "",
    repeatPassword: "",
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showRepeatPassword, setShowRepeatPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [emailExists, setEmailExists] = useState(false);
  const [step, setStep] = useState(1); // Estado para controlar el paso actual

  const navigate = useNavigate();

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    // Validar que el nombre y apellido solo contengan letras y espacios
    if (
      (name === "name" || name === "lastName") &&
      !/^[a-zA-Z\s]*$/.test(value)
    ) {
      return;
    }

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const togglePasswordVisibility = () => setShowPassword(!showPassword);
  const toggleRepeatPasswordVisibility = () =>
    setShowRepeatPassword(!showRepeatPassword);

  const validateFields = () => {
    const newErrors: Record<string, string> = {};
    const {
      name,
      lastName,
      email,
      sexo,
      tipo_usuario,
      password,
      repeatPassword,
    } = formData;

    if (step === 1) {
      if (!name) newErrors.name = "El nombre es obligatorio.";
      else if (name.length < 3) {
        newErrors.name = "El nombre debe tener al menos 3 carácteres.";
      } else if (name.length > 20) {
        newErrors.name = "El nombre debe tener como máximo 3 cáracteres.";
      }
      if (!lastName) newErrors.lastName = "El apellido es obligatorio.";
      else if (lastName.length < 3) {
        newErrors.lastName = "El apellido debe tener al menos 3 carácteres";
      }
    }

    if (step === 2) {
      if (!email) {
        newErrors.email = "El correo es obligatorio.";
      } else if (!/\S+@\S+\.\S+/.test(email)) {
        newErrors.email = "El correo electrónico no es válido.";
      }
      if (!sexo) newErrors.sexo = "Seleccione su sexo.";
      if (!tipo_usuario)
        newErrors.tipo_usuario = "Seleccione un tipo de usuario.";
    }

    if (step === 3) {
      const passwordRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,15}$/;

      if (!password) {
        newErrors.password = "La contraseña es obligatoria.";
      } else if (!passwordRegex.test(password)) {
        newErrors.password =
          "La contraseña debe tener entre 8 y 15 caracteres, incluir al menos una letra minúscula, una letra mayúscula, un número y un carácter especial.";
      }
      if (!repeatPassword) {
        newErrors.repeatPassword = "Debe repetir la contraseña.";
      } else if (password !== repeatPassword) {
        newErrors.password = "Las contraseñas no coinciden.";
        newErrors.repeatPassword = "Las contraseñas no coinciden.";
      }
    }

    setFieldErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateFields()) {
      setStep(step + 1);
      setFieldErrors({});
    }
  };

  const handleBack = () => {
    setStep(step - 1);
    setFieldErrors({});
  };

  const userRegister = async () => {
    if (!validateFields()) return;

    const data: UserRegistrationData = {
      correo: formData.email,
      nombre: formData.name,
      apellido: formData.lastName,
      password: formData.password,
      sexo: formData.sexo,
      tipo_usuario: formData.tipo_usuario,
    };

    setIsSubmitting(true);
    try {
      const response = await registerUser(data);

      // Guardar el id del usuario junto con otros datos en el localStorage
      localStorage.setItem(
        "user",
        JSON.stringify({
          id: response.id, // Suponiendo que `response` contiene el ID del usuario
          nombre: response.nombre,
          apellido: response.apellido,
          tipo_usuario: response.tipo_usuario,
        })
      );

      setIsSuccess(true);
      setTimeout(() => {
        const route =
          formData.tipo_usuario === "profesor" ? "/home" : "/view-estudent";
        navigate(route, { state: { message: "Registro exitoso" } });
        setIsSuccess(false);
      }, 2000);

      setEmailExists(false);
    } catch (error: any) {
      if (error.message === "Correo ya registrado.") {
        setEmailExists(true);
      } else {
        alert("Ocurrió un error inesperado. Intente nuevamente.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClassName = (field: string) =>
    `w-full border px-3 py-2 text-sm rounded-md ${
      fieldErrors[field]
        ? "border-red-500 focus:ring-red-500"
        : "border-gray-300 focus:ring-blue-400"
    } focus:outline-none bg-gray-50 text-gray-700`;

  return (
    <div className="w-screen h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 to-purple-600">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className=" max-w-screen-sm bg-white p-8 rounded-2xl shadow-lg"
      >
        <h2 className="text-3xl font-bold mb-6 text-center text-blue-800 ">
          Registro de Usuarios
        </h2>

        {isSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="text-green-500 text-center mb-4"
          >
            ¡Registro exitoso!
          </motion.div>
        )}
        <div className="flex items-center justify-center">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (step < 3) {
                handleNext();
              } else {
                userRegister();
              }
            }}
            className="space-y-6 w-64    "
          >
            {/* Paso 1: Nombre y Apellido */}
            {step === 1 && (
              <>
                {/* Nombre */}
                <div>
                  <label className="mb-1 font-medium text-gray-700 flex items-center gap-2">
                    <FaUser /> Nombre
                  </label>
                  <input
                    type="text"
                    name="name"
                    className={inputClassName("name")}
                    minLength={3}
                    value={formData.name}
                    maxLength={20}
                    onChange={handleInputChange}
                  />
                  {fieldErrors.name && (
                    <span className="text-red-500 text-sm">
                      {fieldErrors.name}
                    </span>
                  )}
                </div>

                {/* Apellido */}
                <div>
                  <label className="mb-1 font-medium text-gray-700 flex items-center gap-2">
                    <FaUser /> Apellidos
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    minLength={3}
                    maxLength={30}
                    className={inputClassName("lastName")}
                    value={formData.lastName}
                    onChange={handleInputChange}
                  />
                  {fieldErrors.lastName && (
                    <span className="text-red-500 text-sm">
                      {fieldErrors.lastName}
                    </span>
                  )}
                </div>
              </>
            )}

            {/* Paso 2: Datos de contacto y selección */}
            {step === 2 && (
              <>
                {/* Correo Electrónico */}
                <div>
                  <label className="mb-1 font-medium text-gray-700 flex items-center gap-2">
                    <FaEnvelope /> Correo Electrónico
                  </label>
                  <input
                    type="email"
                    name="email"
                    className={inputClassName("email")}
                    value={formData.email}
                    onChange={handleInputChange}
                  />
                  {fieldErrors.email && (
                    <span className="text-red-500 text-sm">
                      {fieldErrors.email}
                    </span>
                  )}
                </div>

                {/* Sexo */}
                <div>
                  <Label className="text-gray-700 font-medium flex items-center gap-2 text-lg">
                    <FaGenderless /> Sexo
                  </Label>
                  <Select
                    onValueChange={(value) =>
                      handleInputChange({
                        target: { name: "sexo", value },
                      } as React.ChangeEvent<HTMLSelectElement>)
                    }
                    value={formData.sexo}
                  >
                    <SelectTrigger className={inputClassName("sexo")}>
                      <SelectValue placeholder="Selecciona tu sexo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="masculino">Masculino</SelectItem>
                      <SelectItem value="femenino">Femenino</SelectItem>
                    </SelectContent>
                  </Select>
                  {fieldErrors.sexo && (
                    <span className="text-red-500 text-sm">
                      {fieldErrors.sexo}
                    </span>
                  )}
                </div>

                {/* Tipo de Usuario */}
                <div>
                  <Label className="text-gray-700 font-medium flex items-center gap-2 text-lg">
                    <FaUserTie /> Tipo de Usuario
                  </Label>
                  <Select
                    onValueChange={(value) =>
                      handleInputChange({
                        target: { name: "tipo_usuario", value },
                      } as React.ChangeEvent<HTMLSelectElement>)
                    }
                    value={formData.tipo_usuario}
                  >
                    <SelectTrigger className={inputClassName("tipo_usuario")}>
                      <SelectValue placeholder="Selecciona el tipo de usuario" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="estudiante">Estudiante</SelectItem>
                      <SelectItem value="profesor">Profesor</SelectItem>
                    </SelectContent>
                  </Select>
                  {fieldErrors.tipo_usuario && (
                    <span className="text-red-500 text-sm">
                      {fieldErrors.tipo_usuario}
                    </span>
                  )}
                </div>
              </>
            )}

            {/* Paso 3: Contraseñas */}
            {step === 3 && (
              <>
                {/* Contraseña */}
                <div>
                  <label className="mb-1 font-medium text-gray-700 flex items-center gap-2">
                    <FaLock /> Contraseña
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      className={`${inputClassName("password")} pr-10`}
                      value={formData.password}
                      minLength={8}
                      maxLength={15}
                      onChange={handleInputChange}
                    />
                    <button
                      type="button"
                      onClick={togglePasswordVisibility}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 p-0.5 h-5 w-5 flex items-center justify-center text-gray-500 bg-gray-50"
                      aria-label={
                        showPassword
                          ? "Ocultar contraseña"
                          : "Mostrar contraseña"
                      }
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <span className="text-red-500 text-sm">
                      {fieldErrors.password}
                    </span>
                  )}
                </div>

                {/* Repetir Contraseña */}
                <div>
                  <label className="mb-1 font-medium text-gray-700 flex items-center gap-2">
                    <FaLock /> Repetir Contraseña
                  </label>
                  <div className="relative">
                    <input
                      type={showRepeatPassword ? "text" : "password"}
                      name="repeatPassword"
                      className={`${inputClassName("repeatPassword")} pr-10`}
                      value={formData.repeatPassword}
                      minLength={8}
                      maxLength={15}
                      onChange={handleInputChange}
                    />
                    <button
                      type="button"
                      onClick={toggleRepeatPasswordVisibility}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 p-0.5 h-5 w-5 flex items-center justify-center text-gray-500 bg-gray-50"
                      aria-label={
                        showRepeatPassword
                          ? "Ocultar contraseña"
                          : "Mostrar contraseña"
                      }
                    >
                      {showRepeatPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {fieldErrors.repeatPassword && (
                    <span className="text-red-500 text-sm">
                      {fieldErrors.repeatPassword}
                    </span>
                  )}
                </div>
              </>
            )}

            {/* Navegación entre pasos */}
            <div className="flex justify-between flex-col ">
              {step < 3 && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={handleNext}
                  className="bg-blue-700 text-white font-semibold rounded-lg px-4 py-2 hover:bg-blue-800 transition-colors ml-auto w-full  "
                >
                  Siguiente
                </motion.button>
              )}
              {step > 1 && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={handleBack}
                  className="bg-blue-700 text-white font-semibold rounded-lg px-4 py-2 hover:bg-blue-800 transition-color mt-5 "
                  hover:bg-blue-800
                >
                  Atrás
                </motion.button>
              )}
              {step === 3 && (
                <motion.button
                  whileHover={!isSubmitting ? { scale: 1.05 } : undefined}
                  whileTap={!isSubmitting ? { scale: 0.95 } : undefined}
                  type="submit"
                  disabled={isSubmitting}
                  className={`font-semibold rounded-lg px-4 py-2 transition-colors ${
                    isSubmitting
                      ? "bg-gray-400 cursor-not-allowed text-white"
                      : "bg-green-600 text-white hover:bg-green-700"
                  } ml-auto w-full mt-5`}
                >
                  {isSubmitting ? "Registrando..." : "Registrarse"}
                </motion.button>
              )}
            </div>

            {/* Botón Volver */}
            {step === 1 && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={() => navigate("/login")}
                className="w-full  text-white font-semibold rounded-lg px-4 py-2 hover:bg-blue-800 transition-colors mt-4   bg-blue-700  "
              >
                Volver
              </motion.button>
            )}

            {/* Mensaje de correo ya registrado */}
            {emailExists && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="text-red-500 text-center mt-4"
              >
                El correo ya está registrado.
              </motion.div>
            )}
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
