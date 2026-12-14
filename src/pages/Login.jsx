import s from "./Register.module.css"
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { motion } from "framer-motion"
import { toast } from "react-toastify"
import { supabaseProperties } from "../supabaseProperties"

const Login = () => {
    const { t } = useTranslation()
    const navigate = useNavigate()

    const [showPassword, setShowPassword] = useState(false)
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [submitting, setSubmitting] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (submitting) return
        setSubmitting(true)

        try {
            const { error } = await supabaseProperties.auth.signInWithPassword({
                email: email.trim(),
                password,
            })

            if (error) {
                toast.error(t("wrongData"))
                return
            }

            navigate("/", { replace: true })
        } catch {
            toast.error(t("wrongData"))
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
                <h2>{t("login")}</h2>

                <input
                    type="email"
                    placeholder={t("registerEmail")}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                />

                {!email && (
                    <span className={s.required}>* {t("requiredField")}</span>
                )}

                <div className={s.passwordBox}>
                    <input
                        type={showPassword ? "text" : "password"}
                        placeholder={t("registerPassword")}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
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

                {!password && (
                    <span className={s.required}>* {t("requiredField")}</span>
                )}

                <button type="submit" disabled={submitting}>
                    {t("login")}
                </button>

                <p className={s.bottom}>
                    {t("noAccount")}{" "}
                    <Link to="/register">{t("registerButton")}</Link>
                </p>
            </motion.form>
        </section>
    )
}

export default Login
