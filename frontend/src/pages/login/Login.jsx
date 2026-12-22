import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import {
  FaArrowLeft,
  FaLock,
  FaRightToBracket,
  FaShieldHalved,
  FaUserPlus,
  FaUserTie,
  FaWater,
} from "react-icons/fa6";
import { toast } from "react-toastify";

import { useAuth } from "../../context/auth";
import { INSTITUTION } from "../../config/institution";
import { PROFILE_AREAS } from "../../config/profile";

const inputBaseCls =
  "w-full rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink outline-none transition-colors focus:border-secondary focus:ring-1 focus:ring-secondary";

const iconInputCls =
  "w-full rounded-lg border border-line bg-surface pl-9 pr-3 py-2.5 text-xs text-ink outline-none transition-colors focus:border-secondary focus:ring-1 focus:ring-secondary";

const labelCls = "mb-1 block text-xs font-semibold text-vul-label";

export const Login = () => {
  const navigate = useNavigate();
  const { register, handleSubmit, getValues, reset } = useForm();
  const [view, setView] = useState("login");
  const [passMatch, setPassMatch] = useState(false);

  const { signUp, signIn, isAuthenticated } = useAuth();

  const showValidationErrors = (errors) => {
    Object.entries(errors).forEach(([field, error]) => {
      if (error?.message) {
        toast.error(error.message, { toastId: `validation-${field}` });
      }
    });
  };

  useEffect(() => {
    if (isAuthenticated) navigate("/");
  }, [isAuthenticated, navigate]);

  const onSubmitLogin = handleSubmit(async (values) => {
    try {
      await signIn(values);
      toast.info("Bienvenido al sistema SIGHIL", { toastId: "bienvenida" });
      reset();
    } catch (error) {
      toast.error(error.response?.data?.message ?? "No se pudo iniciar sesión");
    }
  }, showValidationErrors);

  const onSubmitRegister = handleSubmit(async (values) => {
    if (!passMatch) {
      toast.error("Las contraseñas no coinciden", { toastId: "pass-match" });
      return;
    }

    try {
      await signUp(values);
      toast.success(
        "Solicitud de registro enviada. El administrador del sistema validará tus credenciales."
      );
      setView("login");
      reset();
    } catch (error) {
      toast.error(error.response?.data?.message ?? "No se pudo enviar la solicitud");
    }
  }, showValidationErrors);

  return (
    <div className="flex min-h-screen items-center justify-center bg-page p-4 text-ink md:p-8">
      <div className="flex min-h-145 w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-lg md:flex-row">
        {/* ============ PANEL CORPORATIVO ============ */}
        <div className="animated-grad relative flex flex-col justify-between overflow-hidden border-b border-primary/20 p-8 text-white md:w-1/2 md:border-b-0 md:border-r md:p-12">
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-10">
            <FaWater className="text-[280px]" />
          </div>

          <div className="relative z-10 flex items-center gap-3">
            <div className="rounded-lg bg-white/10 p-2">
              <img
                src={INSTITUTION.logo}
                alt={`Logo ${INSTITUTION.alcaldia}`}
                className="h-11 w-auto"
              />
            </div>
            <div>
              <span className="block text-[11px] font-bold uppercase tracking-wider text-sub">
                {INSTITUTION.alcaldia}
              </span>
              <span className="text-xs text-slate-200">
                {INSTITUTION.coordinacion}
              </span>
            </div>
          </div>

          <div className="relative z-10 my-8 md:my-0">
            <h1 className="mb-3 text-4xl font-black tracking-tight text-white md:text-5xl">
              {INSTITUTION.sigla}
            </h1>
            <div className="mb-5 h-1 w-14 rounded bg-sub" />
            <p className="mb-3 text-sm leading-relaxed text-slate-100">
              <strong>{INSTITUTION.nombre}</strong>
            </p>
            <p className="text-xs leading-relaxed text-slate-300">
              {INSTITUTION.descripcion}
            </p>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-4 text-[11px] text-slate-300">
            <span>{INSTITUTION.version}</span>
            <span className="flex items-center gap-1.5">
              <FaShieldHalved className="text-sub" />
              {INSTITUTION.acceso}
            </span>
          </div>
        </div>

        {/* ============ PANEL DE AUTENTICACIÓN ============ */}
        <div className="flex flex-col justify-center bg-surface p-8 md:w-1/2 md:p-12">
          {view === "login" ? (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-primary">
                  Ingreso al sistema
                </h2>
                <p className="mt-1 text-xs text-muted">
                  Introduce tus credenciales autorizadas para acceder a los módulos.
                </p>
              </div>

              <form className="space-y-4" onSubmit={onSubmitLogin} noValidate>
                <div>
                  <label className={labelCls}>Usuario o correo institucional</label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="usuario o correo@dominio.com"
                      maxLength={50}
                      {...register("identificador", {
                        required: {
                          value: true,
                          message: "El usuario o correo es obligatorio",
                        },
                        pattern: {
                          value: /^([^\s@]+@[^\s@]+\.[^\s@]+|[A-Za-z0-9._-]{3,20})$/,
                          message: "Introduce un correo o usuario válido",
                        },
                      })}
                      className={iconInputCls}
                    />
                    <FaUserTie className="pointer-events-none absolute top-3 left-3 text-muted" />
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-xs font-semibold text-vul-label">
                      Contraseña de seguridad
                    </label>
                    <a href="#" className="text-xs font-medium text-secondary hover:underline">
                      ¿La olvidaste?
                    </a>
                  </div>
                  <div className="relative">
                    <input
                      type="password"
                      placeholder="••••••••••••"
                      required
                      {...register("password", {
                        required: {
                          value: true,
                          message: "La contraseña es obligatoria",
                        },
                      })}
                      className={iconInputCls}
                    />
                    <FaLock className="pointer-events-none absolute top-3 left-3 text-muted" />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="remember"
                    {...register("remember")}
                    className="h-4 w-4 cursor-pointer rounded accent-secondary"
                  />
                  <label
                    htmlFor="remember"
                    className="cursor-pointer select-none text-xs text-muted"
                  >
                    Mantener sesión iniciada en este terminal
                  </label>
                </div>

                <button
                  type="submit"
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-secondary py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-primary"
                >
                  <FaRightToBracket />
                  <span>Iniciar sesión</span>
                </button>
              </form>

              <div className="border-t border-line pt-4 text-center">
                <p className="text-xs text-muted">
                  ¿Es tu primera vez ingresando?
                  <button
                    type="button"
                    onClick={() => setView("register")}
                    className="ml-1.5 cursor-pointer font-bold text-secondary hover:underline"
                  >
                    Solicitar registro
                  </button>
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight text-primary">
                  <FaUserPlus className="text-secondary" />
                  <span>Solicitud de registro</span>
                </h2>
                <p className="mt-1 text-xs text-muted">
                  Crea una cuenta técnica. La cuenta requerirá aprobación del administrador.
                </p>
              </div>

              <form className="space-y-3" onSubmit={onSubmitRegister} noValidate>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>Nombre</label>
                    <input
                      type="text"
                      placeholder="Ej. Juan"
                      pattern=".{4,}"
                      required
                      maxLength={100}
                      {...register("nombres", {
                        required: { value: true, message: "El nombre es obligatorio" },
                        pattern: {
                          value: /.{4,}/,
                          message: "El nombre debe tener al menos 4 caracteres",
                        },
                      })}
                      className={inputBaseCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Apellido</label>
                    <input
                      type="text"
                      placeholder="Ej. Pérez"
                      pattern=".{4,}"
                      required
                      maxLength={50}
                      {...register("apellidos", {
                        required: { value: true, message: "El apellido es obligatorio" },
                        pattern: {
                          value: /.{4,}/,
                          message: "El apellido debe tener al menos 4 caracteres",
                        },
                      })}
                      className={inputBaseCls}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>Cédula de Identidad</label>
                    <input
                      type="text"
                      placeholder="00.000.000"
                      maxLength={10}
                      pattern="^\d{1,2}\.\d{3}\.\d{3}"
                      required
                      {...register("cedula", {
                        required: { value: true, message: "La cédula es obligatoria" },
                        maxLength: { value: 10, message: "Máximo 10 caracteres" },
                        pattern: {
                          value: /^\d{1,2}\.\d{3}\.\d{3}/,
                          message: "El formato debe ser 00.000.000",
                        },
                      })}
                      className={`${inputBaseCls} font-mono`}
                    />
                  </div>

                  <div>
                    <label className={labelCls}>Número de teléfono</label>
                    <input
                      type="text"
                      placeholder="0000-0000000"
                      maxLength={12}
                      pattern="^\d{4}-\d{7}"
                      required
                      {...register("telefono", {
                        required: { value: true, message: "El teléfono es obligatorio" },
                        maxLength: { value: 12, message: "Máximo 12 caracteres" },
                        pattern: {
                          value: /^\d{4}-\d{7}/,
                          message: "El formato debe ser 0000-0000000",
                        },
                      })}
                      className={`${inputBaseCls} font-mono`}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Correo institucional</label>
                  <input
                    type="email"
                    placeholder="jperez@alcaldia.gob"
                    required
                    maxLength={50}
                    {...register("correo_electronico", {
                      required: { value: true, message: "El correo es obligatorio" },
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: "Introduce un correo válido",
                      },
                    })}
                    className={inputBaseCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Área o departamento</label>
                  <select
                    required
                    {...register("direccion_dept_id", {
                      required: {
                        value: true,
                        message: "Selecciona un área o departamento",
                      },
                    })}
                    className={inputBaseCls}
                  >
                    {PROFILE_AREAS.map(({ id, label }) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>Contraseña</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      required
                      {...register("password", {
                        required: {
                          value: true,
                          message: "La contraseña es obligatoria",
                        },
                        minLength: {
                          value: 6,
                          message: "La contraseña debe tener al menos 6 caracteres",
                        },
                      })}
                      className={`w-full rounded-lg border bg-surface px-3 py-2 text-xs text-ink outline-none transition-colors ${
                        passMatch
                          ? "border-success focus:border-success"
                          : "border-line focus:border-secondary"
                      }`}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Confirmar</label>
                    <input
                      type="password"
                      name="confirmar_password"
                      placeholder="••••••••"
                      required
                      className={`w-full rounded-lg border bg-surface px-3 py-2 text-xs text-ink outline-none transition-colors ${
                        passMatch
                          ? "border-success focus:border-success"
                          : "border-line focus:border-secondary"
                      }`}
                      onChange={(e) =>
                        setPassMatch(e.target.value === getValues("password"))
                      }
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-2 w-full cursor-pointer rounded-lg bg-success py-2.5 text-xs font-bold text-white shadow-xs transition-opacity hover:opacity-90"
                >
                  Enviar solicitud de alta
                </button>
              </form>

              <div className="border-t border-line pt-3 text-center">
                <button
                  type="button"
                  onClick={() => setView("login")}
                  className="mx-auto inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-primary"
                >
                  <FaArrowLeft />
                  <span>Volver al inicio de sesión</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
