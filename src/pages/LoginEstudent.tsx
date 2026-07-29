import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldError,
} from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { useAuth } from "./auth/useAuth";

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
  const [submitError, setSubmitError] = useState("");
  const [step, setStep] = useState(1); // Estado para controlar el paso actual

  const navigate = useNavigate();
  const { setSession } = useAuth();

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
    setSubmitError("");
    try {
      const response = await registerUser(data);

      // Registra la sesión con los datos que devuelve el registro
      setSession({
        id: response.id,
        correo: response.correo,
        nombre: response.nombre,
        apellido: response.apellido,
        tipo_usuario: response.tipo_usuario,
      });

      setIsSuccess(true);
      setTimeout(() => {
        const route =
          formData.tipo_usuario === "profesor" ? "/home" : "/view-estudent";
        navigate(route, { state: { message: "Registro exitoso" } });
        setIsSuccess(false);
      }, 2000);

      setEmailExists(false);
    } catch (error) {
      if (error instanceof Error && error.message === "Correo ya registrado.") {
        setEmailExists(true);
      } else {
        setSubmitError("Ocurrió un error inesperado. Intente nuevamente.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-screen h-screen flex items-center justify-center bg-gradient-to-br from-indigo-600 to-violet-600 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-sm"
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center text-primary">
              Registro de Usuarios
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isSuccess && (
              <Alert variant="success" className="mb-4">
                <AlertDescription>¡Registro exitoso!</AlertDescription>
              </Alert>
            )}
            {submitError && (
              <Alert variant="destructive" className="mb-4">
                <AlertDescription>{submitError}</AlertDescription>
              </Alert>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (step < 3) {
                  handleNext();
                } else {
                  userRegister();
                }
              }}
              className="flex flex-col gap-4"
            >
              {/* Paso 1: Nombre y Apellido */}
              {step === 1 && (
                <FieldGroup>
                  <Field data-invalid={!!fieldErrors.name}>
                    <FieldLabel htmlFor="name" className="flex items-center gap-2">
                      <FaUser /> Nombre
                    </FieldLabel>
                    <Input
                      id="name"
                      type="text"
                      name="name"
                      minLength={3}
                      maxLength={20}
                      value={formData.name}
                      onChange={handleInputChange}
                      aria-invalid={!!fieldErrors.name}
                    />
                    {fieldErrors.name && (
                      <FieldError>{fieldErrors.name}</FieldError>
                    )}
                  </Field>

                  <Field data-invalid={!!fieldErrors.lastName}>
                    <FieldLabel
                      htmlFor="lastName"
                      className="flex items-center gap-2"
                    >
                      <FaUser /> Apellidos
                    </FieldLabel>
                    <Input
                      id="lastName"
                      type="text"
                      name="lastName"
                      minLength={3}
                      maxLength={30}
                      value={formData.lastName}
                      onChange={handleInputChange}
                      aria-invalid={!!fieldErrors.lastName}
                    />
                    {fieldErrors.lastName && (
                      <FieldError>{fieldErrors.lastName}</FieldError>
                    )}
                  </Field>
                </FieldGroup>
              )}

              {/* Paso 2: Datos de contacto y selección */}
              {step === 2 && (
                <FieldGroup>
                  <Field data-invalid={!!fieldErrors.email}>
                    <FieldLabel htmlFor="email" className="flex items-center gap-2">
                      <FaEnvelope /> Correo Electrónico
                    </FieldLabel>
                    <Input
                      id="email"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      aria-invalid={!!fieldErrors.email}
                    />
                    {fieldErrors.email && (
                      <FieldError>{fieldErrors.email}</FieldError>
                    )}
                  </Field>

                  <Field data-invalid={!!fieldErrors.sexo}>
                    <FieldLabel htmlFor="sexo" className="flex items-center gap-2">
                      <FaGenderless /> Sexo
                    </FieldLabel>
                    <Select
                      onValueChange={(value) =>
                        handleInputChange({
                          target: { name: "sexo", value },
                        } as React.ChangeEvent<HTMLSelectElement>)
                      }
                      value={formData.sexo}
                    >
                      <SelectTrigger id="sexo">
                        <SelectValue placeholder="Selecciona tu sexo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="masculino">Masculino</SelectItem>
                        <SelectItem value="femenino">Femenino</SelectItem>
                      </SelectContent>
                    </Select>
                    {fieldErrors.sexo && (
                      <FieldError>{fieldErrors.sexo}</FieldError>
                    )}
                  </Field>

                  <Field data-invalid={!!fieldErrors.tipo_usuario}>
                    <FieldLabel
                      htmlFor="tipo_usuario"
                      className="flex items-center gap-2"
                    >
                      <FaUserTie /> Tipo de Usuario
                    </FieldLabel>
                    <Select
                      onValueChange={(value) =>
                        handleInputChange({
                          target: { name: "tipo_usuario", value },
                        } as React.ChangeEvent<HTMLSelectElement>)
                      }
                      value={formData.tipo_usuario}
                    >
                      <SelectTrigger id="tipo_usuario">
                        <SelectValue placeholder="Selecciona el tipo de usuario" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="estudiante">Estudiante</SelectItem>
                        <SelectItem value="profesor">Profesor</SelectItem>
                      </SelectContent>
                    </Select>
                    {fieldErrors.tipo_usuario && (
                      <FieldError>{fieldErrors.tipo_usuario}</FieldError>
                    )}
                  </Field>
                </FieldGroup>
              )}

              {/* Paso 3: Contraseñas */}
              {step === 3 && (
                <FieldGroup>
                  <Field data-invalid={!!fieldErrors.password}>
                    <FieldLabel
                      htmlFor="password"
                      className="flex items-center gap-2"
                    >
                      <FaLock /> Contraseña
                    </FieldLabel>
                    <InputGroup>
                      <InputGroupInput
                        id="password"
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={formData.password}
                        minLength={8}
                        maxLength={15}
                        onChange={handleInputChange}
                        aria-invalid={!!fieldErrors.password}
                      />
                      <InputGroupAddon align="inline-end">
                        <InputGroupButton
                          size="icon-xs"
                          onClick={togglePasswordVisibility}
                          aria-label={
                            showPassword
                              ? "Ocultar contraseña"
                              : "Mostrar contraseña"
                          }
                        >
                          {showPassword ? <EyeOff /> : <Eye />}
                        </InputGroupButton>
                      </InputGroupAddon>
                    </InputGroup>
                    {fieldErrors.password && (
                      <FieldError>{fieldErrors.password}</FieldError>
                    )}
                  </Field>

                  <Field data-invalid={!!fieldErrors.repeatPassword}>
                    <FieldLabel
                      htmlFor="repeatPassword"
                      className="flex items-center gap-2"
                    >
                      <FaLock /> Repetir Contraseña
                    </FieldLabel>
                    <InputGroup>
                      <InputGroupInput
                        id="repeatPassword"
                        type={showRepeatPassword ? "text" : "password"}
                        name="repeatPassword"
                        value={formData.repeatPassword}
                        minLength={8}
                        maxLength={15}
                        onChange={handleInputChange}
                        aria-invalid={!!fieldErrors.repeatPassword}
                      />
                      <InputGroupAddon align="inline-end">
                        <InputGroupButton
                          size="icon-xs"
                          onClick={toggleRepeatPasswordVisibility}
                          aria-label={
                            showRepeatPassword
                              ? "Ocultar contraseña"
                              : "Mostrar contraseña"
                          }
                        >
                          {showRepeatPassword ? <EyeOff /> : <Eye />}
                        </InputGroupButton>
                      </InputGroupAddon>
                    </InputGroup>
                    {fieldErrors.repeatPassword && (
                      <FieldError>{fieldErrors.repeatPassword}</FieldError>
                    )}
                  </Field>
                </FieldGroup>
              )}

              {/* Navegación entre pasos */}
              <div className="flex flex-col gap-3">
                {step < 3 && (
                  <Button type="button" onClick={handleNext} className="w-full">
                    Siguiente
                  </Button>
                )}
                {step > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleBack}
                    className="w-full"
                  >
                    Atrás
                  </Button>
                )}
                {step === 3 && (
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    variant="success"
                    className="w-full"
                  >
                    {isSubmitting ? "Registrando..." : "Registrarse"}
                  </Button>
                )}
              </div>

              {/* Botón Volver */}
              {step === 1 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/login")}
                  className="w-full"
                >
                  Volver
                </Button>
              )}

              {/* Mensaje de correo ya registrado */}
              {emailExists && (
                <Alert variant="destructive">
                  <AlertDescription>
                    El correo ya está registrado.
                  </AlertDescription>
                </Alert>
              )}
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default Register;
