import {
    supabaseProperties,
    PROPERTIES_TABLE,
    isSupabasePropertiesConfigured,
} from "./supabaseProperties";
import fallbackDb from "../db.json";
import { createContext, useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { sanitizeImageUrl, sanitizeInternalLink } from "./utils/urlSafety";

export const MyContext = createContext();

const ALLOWED_IMAGE_TYPES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export const MyProvider = ({ children }) => {
    const [isBurger, setIsBurger] = useState(false);
    const handleBurger = () => setIsBurger((prev) => !prev);

    const [properties, setCards] = useState([]);
    const [cardId, setCardId] = useState(null);

    const [user, setUser] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [sessionLoaded, setSessionLoaded] = useState(false);
    const [roleLoaded, setRoleLoaded] = useState(false);

    const [isDark, setIsDark] = useState(false);
    const handleDark = () => {
        setIsDark((prev) => !prev);
    };

    // Clean up legacy insecure client-side auth flags / plaintext credentials
    useEffect(() => {
        try {
            localStorage.removeItem("user");
            localStorage.removeItem("isAuth");
            sessionStorage.removeItem("isAdmin");
        } catch {
            // ignore storage errors
        }
    }, []);

    // Track real Supabase Auth session
    useEffect(() => {
        let mounted = true;

        supabaseProperties.auth
            .getSession()
            .then(({ data: { session } }) => {
                if (!mounted) return;
                const nextUser = session?.user ?? null;
                setUser(nextUser);
                setSessionLoaded(true);
                if (!nextUser) {
                    setIsAdmin(false);
                    setRoleLoaded(true);
                }
            })
            .catch(() => {
                if (!mounted) return;
                setUser(null);
                setIsAdmin(false);
                setSessionLoaded(true);
                setRoleLoaded(true);
            });

        const {
            data: { subscription },
        } = supabaseProperties.auth.onAuthStateChange((_event, session) => {
            if (!mounted) return;
            const nextUser = session?.user ?? null;
            setUser(nextUser);
            setSessionLoaded(true);
            if (!nextUser) {
                setIsAdmin(false);
                setRoleLoaded(true);
            } else {
                setRoleLoaded(false);
            }
        });

        return () => {
            mounted = false;
            subscription.unsubscribe();
        };
    }, []);

    // Verify admin role against Postgres user_roles table (protected by RLS)
    useEffect(() => {
        if (!sessionLoaded || !user) return;

        let cancelled = false;

        const verifyRole = async () => {
            try {
                const { data, error } = await supabaseProperties
                    .from("user_roles")
                    .select("role")
                    .eq("user_id", user.id)
                    .maybeSingle();

                if (cancelled) return;
                setIsAdmin(!error && data?.role === "admin");
            } catch {
                if (cancelled) return;
                setIsAdmin(false);
            } finally {
                if (!cancelled) {
                    setRoleLoaded(true);
                }
            }
        };

        verifyRole();

        return () => {
            cancelled = true;
        };
    }, [user, sessionLoaded]);

    const authLoading = !sessionLoaded || !roleLoaded;

    const signOut = async () => {
        try {
            const { error } = await supabaseProperties.auth.signOut();
            if (error) throw error;
            setUser(null);
            setIsAdmin(false);
            toast.success("Вы вышли из аккаунта");
        } catch {
            toast.error("Ошибка выхода");
        }
    };

    const getFallbackCards = useCallback(() => {
        const list = Array.isArray(fallbackDb?.properties)
            ? fallbackDb.properties
            : [];
        return list.map((item) => ({
            ...item,
            image: sanitizeImageUrl(item.image),
            link: sanitizeInternalLink(item.link),
            bedroomIcon: item.bedroomIcon || "/BACKGROUND_2.svg",
            bathroomIcon: item.bathroomIcon || "/Icon.svg",
            typeIcon: item.typeIcon || "/Icon (1).svg",
        }));
    }, []);

    const getCards = useCallback(async () => {
        if (!isSupabasePropertiesConfigured) {
            setCards(getFallbackCards());
            return;
        }

        try {
            const { data, error } = await supabaseProperties
                .from(PROPERTIES_TABLE)
                .select("*")
                .order("id", { ascending: true });

            if (error) throw error;

            if (!data || data.length === 0) {
                setCards(getFallbackCards());
                return;
            }

            const formattedData = data.map((item) => ({
                id: item.id,

                title: {
                    ru: item.title_ru,
                    en: item.title_en,
                    uz: item.title_uz,
                },

                description: {
                    ru: item.description_ru,
                    en: item.description_en,
                    uz: item.description_uz,
                },

                bedrooms: {
                    ru: item.bedrooms_ru,
                    en: item.bedrooms_en,
                    uz: item.bedrooms_uz,
                },

                bathrooms: {
                    ru: item.bathrooms_ru,
                    en: item.bathrooms_en,
                    uz: item.bathrooms_uz,
                },

                type: {
                    ru: item.type_ru,
                    en: item.type_en,
                    uz: item.type_uz,
                },

                image: sanitizeImageUrl(item.image),
                price: item.price,
                link: sanitizeInternalLink(item.link),

                bedroomIcon: "/BACKGROUND_2.svg",
                bathroomIcon: "/Icon.svg",
                typeIcon: "/Icon (1).svg",
            }));

            setCards(formattedData);
        } catch {
            const fallback = getFallbackCards();
            if (fallback.length > 0) {
                setCards(fallback);
            } else {
                toast.error("Ошибка загрузки");
            }
        }
    }, [getFallbackCards]);

    const getCardId = useCallback(async (id) => {
        const findFallbackCard = () =>
            getFallbackCards().find((item) => String(item.id) === String(id)) || null;

        if (!isSupabasePropertiesConfigured) {
            const fallbackCard = findFallbackCard();
            if (fallbackCard) {
                setCardId(fallbackCard);
            } else {
                toast.error("Карточка не найдена");
            }
            return;
        }

        try {
            const { data, error } = await supabaseProperties
                .from(PROPERTIES_TABLE)
                .select("*")
                .eq("id", id)
                .single();

            if (error || !data) throw error || new Error("Not found");

            const formattedCard = {
                id: data.id,

                title: {
                    ru: data.title_ru,
                    en: data.title_en,
                    uz: data.title_uz,
                },

                description: {
                    ru: data.description_ru,
                    en: data.description_en,
                    uz: data.description_uz,
                },

                image: sanitizeImageUrl(data.image),

                bedrooms: {
                    ru: data.bedrooms_ru,
                    en: data.bedrooms_en,
                    uz: data.bedrooms_uz,
                },

                bathrooms: {
                    ru: data.bathrooms_ru,
                    en: data.bathrooms_en,
                    uz: data.bathrooms_uz,
                },

                type: {
                    ru: data.type_ru,
                    en: data.type_en,
                    uz: data.type_uz,
                },

                price: data.price,
                link: sanitizeInternalLink(data.link),
            };

            setCardId(formattedCard);
        } catch {
            const fallbackCard = findFallbackCard();
            if (fallbackCard) {
                setCardId(fallbackCard);
            } else {
                toast.error("Карточка не найдена");
            }
        }
    }, [getFallbackCards]);

    const deleteCard = async (id) => {
        if (!isAdmin) {
            toast.error("Недостаточно прав");
            return false;
        }

        try {
            const { error } = await supabaseProperties
                .from(PROPERTIES_TABLE)
                .delete()
                .eq("id", id);

            if (error) throw error;

            await getCards();
            toast.success("Карточка удалена");
            return true;
        } catch {
            toast.error("Ошибка удаления");
            return false;
        }
    };

    const createCard = async (data) => {
        if (!isAdmin) {
            toast.error("Недостаточно прав");
            return false;
        }

        try {
            const safeLink = sanitizeInternalLink(data.link);
            const safeImage = sanitizeImageUrl(data.image);

            const { error } = await supabaseProperties
                .from(PROPERTIES_TABLE)
                .insert([
                    {
                        title_ru: data.title.ru,
                        title_en: data.title.en,
                        title_uz: data.title.uz,

                        description_ru: data.description.ru,
                        description_en: data.description.en,
                        description_uz: data.description.uz,

                        bedrooms_ru: data.bedrooms.ru,
                        bedrooms_en: data.bedrooms.en,
                        bedrooms_uz: data.bedrooms.uz,

                        bathrooms_ru: data.bathrooms.ru,
                        bathrooms_en: data.bathrooms.en,
                        bathrooms_uz: data.bathrooms.uz,

                        type_ru: data.type.ru,
                        type_en: data.type.en,
                        type_uz: data.type.uz,

                        image: safeImage,
                        price: data.price,
                        link: safeLink,
                    },
                ]);

            if (error) {
                toast.error(error.message || "Ошибка создания");
                return false;
            }

            await getCards();
            toast.success("Карточка создана");
            return true;
        } catch {
            toast.error("Ошибка создания");
            return false;
        }
    };

    const changeCard = async (data, id) => {
        if (!isAdmin) {
            toast.error("Недостаточно прав");
            return false;
        }

        try {
            const safeLink = sanitizeInternalLink(data.link);
            const safeImage = sanitizeImageUrl(data.image);

            const { error } = await supabaseProperties
                .from(PROPERTIES_TABLE)
                .update({
                    title_ru: data.title.ru,
                    title_en: data.title.en,
                    title_uz: data.title.uz,

                    description_ru: data.description.ru,
                    description_en: data.description.en,
                    description_uz: data.description.uz,

                    bedrooms_ru: data.bedrooms.ru,
                    bedrooms_en: data.bedrooms.en,
                    bedrooms_uz: data.bedrooms.uz,

                    bathrooms_ru: data.bathrooms.ru,
                    bathrooms_en: data.bathrooms.en,
                    bathrooms_uz: data.bathrooms.uz,

                    type_ru: data.type.ru,
                    type_en: data.type.en,
                    type_uz: data.type.uz,

                    image: safeImage,
                    price: data.price,
                    link: safeLink,
                })
                .eq("id", id);

            if (error) throw error;

            await getCards();
            toast.success("Карточка обновлена");
            return true;
        } catch {
            toast.error("Ошибка обновления");
            return false;
        }
    };

    const uploadImage = async (file) => {
        if (!isAdmin) {
            toast.error("Недостаточно прав");
            return null;
        }

        if (!file || !ALLOWED_IMAGE_TYPES.has(file.type)) {
            toast.error("Допустимы только изображения JPG, PNG, WebP или AVIF");
            return null;
        }

        if (file.size > MAX_IMAGE_BYTES) {
            toast.error("Размер изображения не должен превышать 5 МБ");
            return null;
        }

        try {
            const extMap = {
                "image/jpeg": "jpg",
                "image/png": "png",
                "image/webp": "webp",
                "image/avif": "avif",
            };
            const ext = extMap[file.type] || "webp";
            const uniquePart =
                typeof crypto !== "undefined" && crypto.randomUUID
                    ? crypto.randomUUID()
                    : Math.random().toString(36).slice(2, 10);
            const fileName = `properties/${Date.now()}-${uniquePart}.${ext}`;

            const { error } = await supabaseProperties.storage
                .from("images")
                .upload(fileName, file, {
                    contentType: file.type,
                    upsert: false,
                });

            if (error) throw error;

            const { data } = supabaseProperties.storage
                .from("images")
                .getPublicUrl(fileName);

            return data.publicUrl;
        } catch {
            toast.error("Ошибка загрузки картинки");
            return null;
        }
    };

    return (
        <MyContext.Provider
            value={{
                properties,
                getCards,

                createCard,
                deleteCard,
                changeCard,

                getCardId,
                cardId,
                setCardId,

                user,
                isAdmin,
                authLoading,
                signOut,

                isDark,
                handleDark,
                isBurger,
                handleBurger,
                uploadImage,
            }}
        >
            {children}
        </MyContext.Provider>
    );
};
