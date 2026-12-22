import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "react-toastify"

import {
    changeAdminUserPassword,
    changeAdminUserRole,
    deleteAdminUser,
    getAdminStats,
    getAdminUsers,
    updateAdminUser,
} from "../../api/admin"
import { ROLE_LABELS } from "../../auth/permissions"
import { FormField } from "../../shared/components/FormField"
import TopNavbar from "../../shared/components/TopNavbar"
import { PROFILE_AREAS } from "../../config/profile"
import { useAuth } from "../../context/auth"

const ESTATUSES = ["pendiente", "activado", "desactivado"]
const RANGES = [
    { value: 7, label: "7 días" },
    { value: 30, label: "30 días" },
    { value: 0, label: "Todo" },
]

const inputCls = "mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink outline-none transition-colors focus:border-secondary focus:ring-1 focus:ring-secondary"
const thCls = "px-3 py-2 text-left text-[10px] font-bold uppercase tracking-wide text-slate-500"
const tdCls = "px-3 py-2 text-xs text-slate-700"

const formatDay = (key) => {
    if (!key) return "Sin fecha"
    const [year, month, day] = key.split("-")
    return `${day}/${month}/${year}`
}

const statusCls = (estatus) =>
    estatus === "activado"
        ? "bg-emerald-100 text-emerald-700"
        : estatus === "pendiente"
            ? "bg-amber-100 text-amber-700"
            : "bg-slate-200 text-slate-600"

export const Admin = () => {
    const { user } = useAuth()
    const [users, setUsers] = useState([])
    const [stats, setStats] = useState(null)
    const [days, setDays] = useState(7)
    const [loadingUsers, setLoadingUsers] = useState(true)
    const [loadingStats, setLoadingStats] = useState(true)
    const [editingId, setEditingId] = useState(null)
    const [passwordId, setPasswordId] = useState(null)
    const [busyId, setBusyId] = useState(null)
    const { register, handleSubmit, reset, formState: { errors } } = useForm()
    const {
        register: registerPassword,
        handleSubmit: handlePasswordSubmit,
        getValues: getPasswordValues,
        reset: resetPasswordForm,
        formState: { errors: passwordErrors },
    } = useForm()

    useEffect(() => {
        let active = true
        const load = async () => {
            try {
                const data = await getAdminUsers()
                if (active) setUsers(data)
            } catch (error) {
                if (active) toast.error(error.response?.data?.message ?? "No se pudieron cargar los usuarios")
            } finally {
                if (active) setLoadingUsers(false)
            }
        }
        load()
        return () => { active = false }
    }, [])

    useEffect(() => {
        let active = true
        const load = async () => {
            try {
                const data = await getAdminStats(days)
                if (active) setStats(data)
            } catch (error) {
                if (active) toast.error(error.response?.data?.message ?? "No se pudieron cargar las estadísticas")
            } finally {
                if (active) setLoadingStats(false)
            }
        }
        load()
        return () => { active = false }
    }, [days])

    const startEdit = (target) => {
        setPasswordId(null)
        setEditingId(target.id_usuario)
        reset({
            nombres: target.nombres ?? "",
            apellidos: target.apellidos ?? "",
            usuario: target.usuario ?? "",
            cedula: target.cedula ?? "",
            telefono: target.telefono ?? "",
            correo_electronico: target.correo_electronico ?? "",
            direccion_dept_id: target.direccion_dept_id ?? "",
            estatus: target.estatus ?? "pendiente",
        })
    }

    const cancelEdit = () => {
        setEditingId(null)
        reset({})
    }

    const startPassword = (target) => {
        setEditingId(null)
        setPasswordId(target.id_usuario)
        resetPasswordForm()
    }

    const cancelPassword = () => {
        setPasswordId(null)
        resetPasswordForm()
    }

    const onUpdate = handleSubmit(async (values) => {
        if (!editingId) return
        setBusyId(editingId)
        try {
            const updated = await updateAdminUser(editingId, values)
            setUsers((current) => current.map((row) => (row.id_usuario === editingId ? updated : row)))
            setEditingId(null)
            toast.success("Usuario actualizado correctamente")
        } catch (error) {
            toast.error(error.response?.data?.message ?? "No se pudo actualizar el usuario")
        } finally {
            setBusyId(null)
        }
    })

    const onPasswordSubmit = handlePasswordSubmit(async (values) => {
        if (!passwordId) return
        setBusyId(passwordId)
        try {
            await changeAdminUserPassword(passwordId, {
                contrasenaNueva: values.contrasenaNueva,
                confirmarContrasena: values.confirmarContrasena,
            })
            setPasswordId(null)
            resetPasswordForm()
            toast.success("Clave del usuario actualizada correctamente")
        } catch (error) {
            toast.error(error.response?.data?.message ?? "No se pudo actualizar la clave")
        } finally {
            setBusyId(null)
        }
    })

    const handleRoleChange = async (target, rolId) => {
        if (Number(target.id_rol) === Number(rolId)) return
        setBusyId(target.id_usuario)
        try {
            const updated = await changeAdminUserRole(target.id_usuario, rolId)
            setUsers((current) => current.map((row) => (row.id_usuario === target.id_usuario ? updated : row)))
            toast.success("Rol actualizado correctamente")
        } catch (error) {
            toast.error(error.response?.data?.message ?? "No se pudo cambiar el rol")
        } finally {
            setBusyId(null)
        }
    }

    const handleDelete = async (target) => {
        if (!window.confirm(`¿Eliminar al usuario ${target.nombres} ${target.apellidos}?`)) return
        setBusyId(target.id_usuario)
        try {
            await deleteAdminUser(target.id_usuario)
            setUsers((current) => current.filter((row) => row.id_usuario !== target.id_usuario))
            toast.success("Usuario eliminado correctamente")
        } catch (error) {
            toast.error(error.response?.data?.message ?? "No se pudo eliminar el usuario")
        } finally {
            setBusyId(null)
        }
    }

    const changeRange = (range) => {
        setLoadingStats(true)
        setDays(range)
    }

    const dailyRows = (stats?.dates ?? []).map((date) => ({
        date,
        counts: (stats?.forms ?? []).map(
            (form) => form.byDay.find((day) => day.date === date)?.count ?? 0
        ),
    }))
    const maxCount = Math.max(1, ...dailyRows.flatMap((row) => row.counts))

    return (
        <div className="min-h-screen bg-page text-ink">
            <div className="mx-auto grid min-h-screen max-w-6xl grid-rows-[auto_1fr] px-6 py-8">
                <TopNavbar section="administracion" />

                <main className="min-w-0">

                <section className="rounded-xl border border-line bg-surface p-6 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">Usuarios registrados</h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Edita datos, cambia roles, asigna claves o elimina cuentas. El rol y el estatus también se validan en el servidor.
                            </p>
                        </div>
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-600">
                            {users.length} usuarios
                        </span>
                    </div>

                    {loadingUsers ? (
                        <p className="mt-6 text-center text-sm text-slate-500">Cargando usuarios…</p>
                    ) : users.length === 0 ? (
                        <p className="mt-6 rounded-lg bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
                            No hay usuarios registrados.
                        </p>
                    ) : (
                        <div className="mt-5 overflow-x-auto">
                            <table className="w-full min-w-[1040px] border-collapse">
                                <thead>
                                    <tr className="border-b border-slate-200 bg-slate-50">
                                        <th className={thCls}>Nombre</th>
                                        <th className={thCls}>Usuario</th>
                                        <th className={thCls}>Correo</th>
                                        <th className={thCls}>Cédula</th>
                                        <th className={thCls}>Rol</th>
                                        <th className={thCls}>Área</th>
                                        <th className={thCls}>Estatus</th>
                                        <th className={thCls}>Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((row) => (
                                        <tr key={row.id_usuario} className="border-b border-slate-100">
                                            {editingId === row.id_usuario ? (
                                                <td colSpan={8} className="bg-slate-50 px-3 py-4">
                                                    <form onSubmit={onUpdate} noValidate className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                                        <FormField label="Nombre" error={errors.nombres?.message}>
                                                            <input type="text" maxLength={100} className={inputCls} {...register("nombres", { required: "Obligatorio", pattern: { value: /.{4,}/, message: "Mínimo 4 caracteres" } })} />
                                                        </FormField>
                                                        <FormField label="Apellido" error={errors.apellidos?.message}>
                                                            <input type="text" maxLength={50} className={inputCls} {...register("apellidos", { required: "Obligatorio", pattern: { value: /.{4,}/, message: "Mínimo 4 caracteres" } })} />
                                                        </FormField>
                                                        <FormField label="Nombre de usuario" error={errors.usuario?.message}>
                                                            <input type="text" maxLength={20} placeholder="usuario" className={inputCls} {...register("usuario", { validate: (value) => !value || /^[A-Za-z0-9._-]{3,20}$/.test(value) || "3-20: letras, números, . _ -" })} />
                                                        </FormField>
                                                        <FormField label="Cédula" error={errors.cedula?.message}>
                                                            <input type="text" maxLength={10} className={inputCls} {...register("cedula", { required: "Obligatoria", pattern: { value: /^\d{1,2}\.\d{3}\.\d{3}$/, message: "Formato 00.000.000" } })} />
                                                        </FormField>
                                                        <FormField label="Teléfono" error={errors.telefono?.message}>
                                                            <input type="text" maxLength={12} className={inputCls} {...register("telefono", { required: "Obligatorio", pattern: { value: /^\d{4}-\d{7}$/, message: "Formato 0000-0000000" } })} />
                                                        </FormField>
                                                        <FormField label="Correo" error={errors.correo_electronico?.message}>
                                                            <input type="email" maxLength={50} className={inputCls} {...register("correo_electronico", { required: "Obligatorio", pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Correo inválido" } })} />
                                                        </FormField>
                                                        <FormField label="Área" error={errors.direccion_dept_id?.message}>
                                                            <select className={inputCls} {...register("direccion_dept_id", { required: "Obligatoria" })}>
                                                                {PROFILE_AREAS.map(({ id, label }) => (
                                                                    <option key={id} value={id}>{label}</option>
                                                                ))}
                                                            </select>
                                                        </FormField>
                                                        <FormField label="Estatus" error={errors.estatus?.message}>
                                                            <select className={inputCls} {...register("estatus", { required: "Obligatorio" })}>
                                                                {ESTATUSES.map((estatus) => (
                                                                    <option key={estatus} value={estatus}>{estatus}</option>
                                                                ))}
                                                            </select>
                                                        </FormField>
                                                        <div className="flex items-end gap-2">
                                                            <button
                                                                type="submit"
                                                                disabled={busyId === row.id_usuario}
                                                                className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
                                                            >
                                                                Guardar
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={cancelEdit}
                                                                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
                                                            >
                                                                Cancelar
                                                            </button>
                                                        </div>
                                                    </form>
                                                </td>
                                            ) : passwordId === row.id_usuario ? (
                                                <td colSpan={8} className="bg-slate-50 px-3 py-4">
                                                    <form onSubmit={onPasswordSubmit} noValidate className="grid gap-3 sm:grid-cols-2">
                                                        <FormField label="Nueva clave" error={passwordErrors.contrasenaNueva?.message}>
                                                            <input type="password" autoComplete="new-password" className={inputCls} {...registerPassword("contrasenaNueva", { required: "Obligatoria", minLength: { value: 6, message: "Mínimo 6 caracteres" } })} />
                                                        </FormField>
                                                        <FormField label="Confirmar clave" error={passwordErrors.confirmarContrasena?.message}>
                                                            <input type="password" autoComplete="new-password" className={inputCls} {...registerPassword("confirmarContrasena", { required: "Obligatoria", validate: (value) => value === getPasswordValues("contrasenaNueva") || "Las claves no coinciden" })} />
                                                        </FormField>
                                                        <div className="flex items-end gap-2 sm:col-span-2">
                                                            <button
                                                                type="submit"
                                                                disabled={busyId === row.id_usuario}
                                                                className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
                                                            >
                                                                {busyId === row.id_usuario ? "Guardando…" : "Guardar"}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={cancelPassword}
                                                                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
                                                            >
                                                                Cancelar
                                                            </button>
                                                        </div>
                                                    </form>
                                                </td>
                                            ) : (
                                                <>
                                                    <td className={`${tdCls} font-semibold text-slate-900`}>
                                                        {row.nombres} {row.apellidos}
                                                    </td>
                                                    <td className={`${tdCls} font-mono`}>{row.usuario ?? "—"}</td>
                                                    <td className={tdCls}>{row.correo_electronico}</td>
                                                    <td className={`${tdCls} font-mono`}>{row.cedula ?? "—"}</td>
                                                    <td className={tdCls}>
                                                        <select
                                                            aria-label={`Rol de ${row.nombres} ${row.apellidos}`}
                                                            value={row.id_rol}
                                                            disabled={busyId === row.id_usuario || Number(row.id_usuario) === Number(user?.id_usuario)}
                                                            onChange={(event) => handleRoleChange(row, event.target.value)}
                                                            className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-700 outline-none transition focus:border-sub disabled:opacity-60"
                                                        >
                                                            {Object.entries(ROLE_LABELS).map(([id, label]) => (
                                                                <option key={id} value={id}>{label}</option>
                                                            ))}
                                                        </select>
                                                    </td>
                                                    <td className={tdCls}>{row.direccion ?? "—"}</td>
                                                    <td className={tdCls}>
                                                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${statusCls(row.estatus)}`}>
                                                            {row.estatus ?? "—"}
                                                        </span>
                                                    </td>
                                                    <td className={tdCls}>
                                                        <div className="flex gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => startEdit(row)}
                                                                className="rounded-lg border border-slate-300 px-3 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100"
                                                            >
                                                                Editar
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => startPassword(row)}
                                                                disabled={busyId === row.id_usuario || Number(row.id_usuario) === Number(user?.id_usuario)}
                                                                title={Number(row.id_usuario) === Number(user?.id_usuario) ? "Cambia tu clave en Mi perfil" : undefined}
                                                                className="rounded-lg border border-slate-300 px-3 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
                                                            >
                                                                Clave
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleDelete(row)}
                                                                disabled={busyId === row.id_usuario || Number(row.id_usuario) === Number(user?.id_usuario)}
                                                                className="rounded-lg bg-alert px-3 py-1.5 text-[11px] font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
                                                            >
                                                                Eliminar
                                                            </button>
                                                        </div>
                                                    </td>
                                                </>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                <section className="mt-6 rounded-xl border border-line bg-surface p-6 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">Estadísticas de formularios</h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Totales acumulados y registros por día según la fecha de transcripción de cada formulario.
                            </p>
                        </div>
                        <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
                            {RANGES.map(({ value, label }) => (
                                <button
                                    key={value}
                                    type="button"
                                    onClick={() => changeRange(value)}
                                    className={`rounded-md px-3 py-1.5 text-[11px] font-semibold transition ${days === value ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {loadingStats ? (
                        <p className="mt-6 text-center text-sm text-slate-500">Cargando estadísticas…</p>
                    ) : stats ? (
                        <>
                            <div className="mt-5 grid gap-3 sm:grid-cols-3">
                                {(stats.forms ?? []).map((form) => (
                                    <div key={form.key} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                        <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                                            {form.label}
                                        </p>
                                        <p className="mt-2 text-3xl font-black text-slate-900">
                                            {form.available ? form.total : "—"}
                                        </p>
                                        <p className="mt-1 text-[11px] text-slate-500">
                                            {form.available
                                                ? `${form.sinFecha} sin fecha`
                                                : form.message}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-6 overflow-x-auto">
                                <table className="w-full min-w-[720px] border-collapse">
                                    <thead>
                                        <tr className="border-b border-slate-200 bg-slate-50">
                                            <th className={thCls}>Día</th>
                                            {(stats.forms ?? []).map((form) => (
                                                <th key={form.key} className={thCls}>{form.label}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {dailyRows.length === 0 ? (
                                            <tr>
                                                <td colSpan={(stats.forms?.length ?? 0) + 1} className="px-3 py-6 text-center text-xs text-slate-500">
                                                    No hay registros con fecha en el rango seleccionado.
                                                </td>
                                            </tr>
                                        ) : (
                                            dailyRows.map((row) => (
                                                <tr key={row.date} className="border-b border-slate-100">
                                                    <td className={`${tdCls} font-semibold text-slate-600`}>{formatDay(row.date)}</td>
                                                    {row.counts.map((count, index) => (
                                                        <td key={stats.forms[index].key} className={tdCls}>
                                                            <div className="flex items-center gap-2">
                                                                <span className="w-6 text-right font-mono text-slate-600">{count}</span>
                                                                <div className="h-2 flex-1 rounded bg-slate-100">
                                                                    <div
                                                                        className="h-2 rounded bg-secondary"
                                                                        style={{ width: `${(count / maxCount) * 100}%` }}
                                                                    />
                                                                </div>
                                                            </div>
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <p className="mt-4 text-[11px] text-slate-400">
                                Rango: {stats.range?.from ? formatDay(stats.range.from) : "inicio"} — {formatDay(stats.range?.to)}
                            </p>
                        </>
                    ) : (
                        <p className="mt-6 text-center text-sm text-slate-500">No se pudieron cargar las estadísticas.</p>
                    )}
                </section>
                </main>
            </div>
        </div>
    )
}
