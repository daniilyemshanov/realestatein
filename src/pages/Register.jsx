import s from "./Register.module.css"
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { motion } from "framer-motion"
import { toast } from "react-toastify"
import { supabaseProperties } from "../supabaseProperties"

const Register = () => {
    const { t } = useTranslation()
    const navigate = useNavigate()

    const [showPassword, setShowPassword] = useState(false)
    const [submitting, setSubmitting] = useState(false)

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
    })

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (submitting) return
        if (form.password.length < 6) {
            toast.error("Пароль должен содержать минимум 6 символов")
            return
        }

        setSubmitting(true)

        try {
            const { data, error } = await supabaseProperties.auth.signUp({
                email: form.email.trim(),
                password: form.password,
                options: {
                    data: {
                        name: form.name.trim(),
                    },
                },
            })

            if (error) {
                toast.error(error.message || "Ошибка регистрации")
                return
            }

            if (data.session) {
                navigate("/", { replace: true })
            } else {
                toast.success("Проверьте почту для подтверждения аккаунта")
                navigate("/login", { replace: true })
            }
        } catch {
            toast.error("Ошибка регистрации")
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <section className={s.register}>
            <div className={s.blur1}></div>
            <div className={s.blur2}></div>

            <motion.form
                initial={{ opacity: 0, y: 80 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
                className={s.form}
                onSubmit={handleSubmit}
            >
                <h2>{t("registerTitle")}</h2>

                <input
                    type="text"
                    placeholder={t("registerName")}
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    autoComplete="name"
                    required
                />

                {!form.name && (
                    <span className={s.required}>* {t("requiredField")}</span>
                )}

                <input
                    type="email"
                    placeholder={t("registerEmail")}
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                />

                {!form.email && (
                    <span className={s.required}>* {t("requiredField")}</span>
                )}

                <div className={s.passwordBox}>
                    <input
                        type={showPassword ? "text" : "password"}
                        placeholder={t("registerPassword")}
                        name="password"
                        value={form.password}
                        onChange={handleChange}
                        autoComplete="new-password"
                        minLength={6}
                        required
                    />

                    <button
                        type="button"
                        className={s.eye}
                        onClick={() => setShowPassword(!showPassword)}
                    >
                        {showPassword ? "🙈" : "👁"}
                    </button>
                </div>

                {!form.password && (
                    <span className={s.required}>* {t("requiredField")}</span>
                )}

                <button type="submit" disabled={submitting}>
                    {t("registerButton")}
                </button>

                <p className={s.bottom}>
                    {t("haveAccount")}{" "}
                    <Link to="/login">{t("login")}</Link>
                </p>
            </motion.form>
        </section>
    )
}

export default Register
