import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
    en: {
        translation: {
            common: {
                search: "Search",
                notifications: "Notifications",
                profile: "Profile",
                settings: "Settings",
                logout: "Logout",
                theme: "Theme",
                language: "Language",
                delete: "Delete",
                edit: "Edit",
                cancel: "Cancel",
                save: "Save",
                create: "Create",
                loading: "Loading...",
            },
            org: {
                title: "Organizations",
                my_organizations: "My organizations",
                create_org: "New organization",
                no_orgs: "No organizations found",
                members: "Members",
                role: "Role",
                owner: "Owner",
                admin: "Admin",
                member: "Member",
                danger_zone: "Danger Zone",
                delete_warning: "This action cannot be undone. This will permanently delete the organization.",
            }
        }
    },
    pt: {
        translation: {
            common: {
                search: "Buscar",
                notifications: "Notificações",
                profile: "Perfil",
                settings: "Configurações",
                logout: "Sair",
                theme: "Tema",
                language: "Idioma",
                delete: "Excluir",
                edit: "Editar",
                cancel: "Cancelar",
                save: "Salvar",
                create: "Criar",
                loading: "Carregando...",
            },
            org: {
                title: "Organizações",
                my_organizations: "Minhas organizações",
                create_org: "Nova organização",
                no_orgs: "Nenhuma organização encontrada",
                members: "Membros",
                role: "Cargo",
                owner: "Dono",
                admin: "Administrador",
                member: "Membro",
                danger_zone: "Zona de Perigo",
                delete_warning: "Esta ação não pode ser desfeita. Isso excluirá permanentemente a organização.",
            }
        }
    }
};

i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources,
        fallbackLng: 'en',
        interpolation: {
            escapeValue: false,
        },
    });

export default i18n;
