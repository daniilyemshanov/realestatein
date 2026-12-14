import s from "./Nav.module.css";
import { useContext, useState, useEffect, useRef } from "react";
import { MyContext } from "../Context";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

const Nav = () => {
    const { t, i18n } = useTranslation();

    const [langOpen, setLangOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [show, setShow] = useState(true);
    const [lastScroll, setLastScroll] = useState(0);

    const langRef = useRef(null);
    const profileRef = useRef(null);

    const changeLanguage = (lng) => {
        i18n.changeLanguage(lng);
        localStorage.setItem("language", lng);
        setLangOpen(false);
    };

    useEffect(() => {
        const handleScroll = () => {
            const currentScroll = window.scrollY;
            if (currentScroll <= 80) {
                setShow(true);
            } else if (currentScroll > lastScroll) {
                setShow(false);
                setLangOpen(false);
                setProfileOpen(false);
            } else {
                setShow(true);
            }
            setLastScroll(currentScroll);
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, [lastScroll]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (langRef.current && !langRef.current.contains(e.target)) {
                setLangOpen(false);
            }
            if (profileRef.current && !profileRef.current.contains(e.target)) {
                setProfileOpen(false);
            }
        };
        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                setLangOpen(false);
                setProfileOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    const { handleBurger, handleIsAdmin, handleDark, isDark, logoutAdmin, isAdmin } = useContext(MyContext);

    let user = null;
    try {
        user = JSON.parse(localStorage.getItem("user"));
    } catch {
        user = null;
    }
    const isAuth = localStorage.getItem("isAuth");

    const location = useLocation();
    const navigate = useNavigate();

    const goHome = () => {
        if (location.pathname === "/") {
            window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
            navigate("/");
        }
    };

    const currentLangLabel = (i18n.language || "ru").slice(0, 2).toUpperCase();
    const userInitial = user?.name ? user.name.trim().charAt(0).toUpperCase() : null;

    return (
        <nav className={`${s.nav} ${show ? s.activeNav : s.hidden}`}>
            <div className={s.block}>
                <button
                    type="button"
                    className={s.brandBtn}
                    onClick={goHome}
                    aria-label="Realestatein"
                >
                    <img
                        className={s.logo}
                        src="/logo-icon.webp"
                        alt="Realestatein"
                    />
                    <span className={s.brandName}>Realestatein</span>
                </button>

                <div className={s.links}>
                    <NavLink
                        className={({ isActive }) => (isActive ? `${s.link} ${s.active}` : s.link)}
                        to="/"
                    >
                        {t("home")}
                    </NavLink>

                    <NavLink
                        className={({ isActive }) => (isActive ? `${s.link} ${s.active}` : s.link)}
                        to="/AboutUs"
                    >
                        {t("aboutUs")}
                    </NavLink>

                    <NavLink
                        className={({ isActive }) => (isActive ? `${s.link} ${s.active}` : s.link)}
                        to="/Properties"
                    >
                        {t("properties")}
                    </NavLink>

                    <NavLink
                        className={({ isActive }) => (isActive ? `${s.link} ${s.active}` : s.link)}
                        to="/Services"
                    >
                        {t("services")}
                    </NavLink>
                </div>

                <div className={s.right}>
                    <NavLink
                        to="/ContactUs"
                        className={({ isActive }) =>
                            isActive ? `${s.linkk} ${s.activeBtn}` : s.linkk
                        }
                    >
                        {t("contactUs")}
                    </NavLink>

                    <div className={s.controlGroup}>
                        <div className={s.dropdownWrapper} ref={langRef}>
                            <button
                                type="button"
                                className={s.controlBtn}
                                onClick={() => {
                                    setLangOpen((prev) => !prev);
                                    setProfileOpen(false);
                                }}
                                aria-label="Language"
                                aria-expanded={langOpen}
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="10" />
                                    <path d="M2 12h20" />
                                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                                </svg>
                                <span className={s.langCode}>{currentLangLabel}</span>
                            </button>

                            <div className={`${s.dropdownMenu} ${langOpen ? s.open : ""}`}>
                                <button
                                    type="button"
                                    className={i18n.language === "ru" ? s.menuItemActive : s.menuItem}
                                    onClick={() => changeLanguage("ru")}
                                >
                                    <span>Русский</span>
                                    <span className={s.menuTag}>RU</span>
                                </button>
                                <button
                                    type="button"
                                    className={i18n.language === "uz" ? s.menuItemActive : s.menuItem}
                                    onClick={() => changeLanguage("uz")}
                                >
                                    <span>O&apos;zbek</span>
                                    <span className={s.menuTag}>UZ</span>
                                </button>
                                <button
                                    type="button"
                                    className={i18n.language === "en" ? s.menuItemActive : s.menuItem}
                                    onClick={() => changeLanguage("en")}
                                >
                                    <span>English</span>
                                    <span className={s.menuTag}>EN</span>
                                </button>
                            </div>
                        </div>

                        <button
                            type="button"
                            className={s.iconBtn}
                            onClick={handleDark}
                            aria-label={isDark ? t("dark") : t("light")}
                            title={isDark ? t("dark") : t("light")}
                        >
                            {isDark ? (
                                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                                </svg>
                            ) : (
                                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="5" />
                                    <line x1="12" y1="1" x2="12" y2="3" />
                                    <line x1="12" y1="21" x2="12" y2="23" />
                                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                                    <line x1="1" y1="12" x2="3" y2="12" />
                                    <line x1="21" y1="12" x2="23" y2="12" />
                                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                                </svg>
                            )}
                        </button>
                    </div>

                    <div className={s.dropdownWrapper} ref={profileRef}>
                        <button
                            type="button"
                            className={s.profileBtn}
                            onClick={() => {
                                setProfileOpen((prev) => !prev);
                                setLangOpen(false);
                            }}
                            aria-expanded={profileOpen}
                            aria-label="Account menu"
                        >
                            <span className={s.avatar}>
                                {userInitial || (
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                        <circle cx="12" cy="7" r="4" />
                                    </svg>
                                )}
                            </span>
                            <span className={s.profileName}>
                                {isAuth && user?.name ? user.name : t("login")}
                            </span>
                            <svg
                                className={`${s.chevron} ${profileOpen ? s.chevronOpen : ""}`}
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <polyline points="6 9 12 15 18 9" />
                            </svg>
                        </button>

                        <div className={`${s.dropdownMenu} ${s.profileMenu} ${profileOpen ? s.open : ""}`}>
                            {isAuth && user?.name && (
                                <div className={s.profileHeader}>
                                    <span className={s.profileGreeting}>{t("hello")},</span>
                                    <strong className={s.profileFullName}>{user.name}</strong>
                                </div>
                            )}

                            {!isAuth && (
                                <button
                                    type="button"
                                    className={s.menuItem}
                                    onClick={() => {
                                        setProfileOpen(false);
                                        navigate("/login");
                                    }}
                                >
                                    <span>{t("login")}</span>
                                </button>
                            )}

                            {isAdmin ? (
                                <>
                                    <button
                                        type="button"
                                        className={s.menuItem}
                                        onClick={() => {
                                            setProfileOpen(false);
                                            navigate("/admin");
                                        }}
                                    >
                                        <span>{t("admin")}</span>
                                    </button>
                                    <button
                                        type="button"
                                        className={s.menuItem}
                                        onClick={() => {
                                            setProfileOpen(false);
                                            logoutAdmin();
                                        }}
                                    >
                                        <span>{t("adminLogout")}</span>
                                    </button>
                                </>
                            ) : (
                                <button
                                    type="button"
                                    className={s.menuItem}
                                    onClick={() => {
                                        setProfileOpen(false);
                                        handleIsAdmin();
                                    }}
                                >
                                    <span>{t("admin")}</span>
                                </button>
                            )}

                            {isAuth && (
                                <button
                                    type="button"
                                    className={s.menuItemDanger}
                                    onClick={() => {
                                        localStorage.removeItem("isAuth");
                                        setProfileOpen(false);
                                        window.location.reload();
                                    }}
                                >
                                    <span>{t("logout")}</span>
                                </button>
                            )}
                        </div>
                    </div>

                    <button
                        type="button"
                        className={s.menuBtn}
                        onClick={handleBurger}
                        aria-label="Open menu"
                    >
                        <svg
                            className={s.menu}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                        >
                            <path d="M3 6h18M3 12h18M3 18h18" />
                        </svg>
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Nav;
