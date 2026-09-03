import { createClient } from '@supabase/supabase-js'

// Отдельный Supabase-проект для недвижимости (ребрендинг realestatein).
// Старый клиент/проект в supabase.js НЕ используется здесь и не изменяется —
// он по-прежнему обслуживает старую таблицу "cardss" и storage bucket "images".
//
// Заполните значения в файле .env (см. .env.example):
//   VITE_SUPABASE_PROPERTIES_URL=...
//   VITE_SUPABASE_PROPERTIES_KEY=...

const supabasePropertiesUrl = import.meta.env.VITE_SUPABASE_PROPERTIES_URL
const supabasePropertiesKey = import.meta.env.VITE_SUPABASE_PROPERTIES_KEY

if (!supabasePropertiesUrl || !supabasePropertiesKey) {
    console.warn(
        '[realestatein] Не заданы VITE_SUPABASE_PROPERTIES_URL / VITE_SUPABASE_PROPERTIES_KEY в .env — карточки недвижимости не смогут загрузиться из новой таблицы.'
    )
}

export const supabaseProperties = createClient(
    supabasePropertiesUrl || 'https://placeholder.supabase.co',
    supabasePropertiesKey || 'placeholder-key'
)

// Имя новой таблицы недвижимости (создаётся отдельно через SQL-скрипт).
export const PROPERTIES_TABLE = 'realestatein_properties'
