
import vuetify, { transformAssetUrls } from 'vite-plugin-vuetify'
export default defineNuxtConfig({

    compatibilityDate: '2025-07-15',
    devtools: { enabled: true },

    typescript: {
        strict: true,
    },

    //...
    build: {
        transpile: ['vuetify'],
    },
    vite: {
        plugins: [
            vuetify({ autoImport: true }),
        ],
        vue: {
            template: {
                transformAssetUrls,
            },
        },
    },
    runtimeConfig: {
        public: {
            CHAT_ID: process.env.CHAT_ID || 'default-chat-id'
        },
        mongodbUri: process.env.MONGODB_URI,  // Только сервер
        botToken: process.env.BOT_TOKEN,      // Только сервер
    }
})