# GitClone - Custom Version Control System

A high-performance, web-based version control system built from scratch. This project implements a Git-like core logic, including branching, versioning (commits), file management, and pull requests, coupled with a robust organization and membership system.

## 🚀 Features

- **Version Control Core**: 
  - Create repositories (called Processes).
  - Branching system (create from existing versions or start empty).
  - Immutable versions (commits) with unique IDs.
  - File management (upload, edit, and browse files).
  - Pull Request workflow (create and merge PRs).
- **Security & Organizations**:
  - Organization-based repository ownership.
  - Role-based access control (Owners, Members).
  - Public and Private repository visibility.
  - Restricted write permissions for authorized users.
- **Modern User Experience**:
  - Full-featured Dashboard for searching repos and organizations.
  - User Profiles with custom Base64 avatars.
  - Real-time UI updates with Framer Motion animations.
  - Seamless Dark Mode support.
  - Responsive design using Tailwind CSS.

## 🛠️ Tech Stack

### Backend
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/) (Python)
- **Database**: PostgreSQL with [SQLAlchemy](https://www.sqlalchemy.org/) (Async)
- **Migrations**: Alembic
- **Security**: JWT Authentication, Password Hashing
- **Architecture**: Service-oriented architecture with clear separation of routes, services, and models.

### Frontend
- **Framework**: [React](https://reactjs.org/) + [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **State Management**: React Context + Hooks
- **HTTP Client**: Axios

## 📂 Project Structure

```text
├── 📁 backend
│   ├── 📁 alembic
│   │   ├── 📁 versions
│   │   │   ├── 🐍 1e45751b6eaa_add_file_tables.py
│   │   │   ├── 🐍 2344c92a73cf_add_avatar_image.py
│   │   │   ├── 🐍 6e66edb1a2d9_change_avatar.py
│   │   │   ├── 🐍 760e39b6b024_create_invite_tables.py
│   │   │   ├── 🐍 92cdec3c5e7f_create_invite_tables.py
│   │   │   ├── 🐍 96a9a79600cc_initial_schema.py
│   │   │   └── 🐍 f95482800c58_add_permission_models.py
│   │   ├── 📄 README
│   │   ├── 🐍 env.py
│   │   └── 📄 script.py.mako
│   ├── 📁 app
│   │   ├── 📁 auth
│   │   │   ├── 📁 routes
│   │   │   │   ├── 🐍 __init__.py
│   │   │   │   └── 🐍 login.py
│   │   │   ├── 📁 schemas
│   │   │   │   ├── 🐍 __init__.py
│   │   │   │   ├── 🐍 google.py
│   │   │   │   ├── 🐍 login.py
│   │   │   │   └── 🐍 token.py
│   │   │   ├── 📁 services
│   │   │   │   ├── 🐍 __init__.py
│   │   │   │   └── 🐍 auth.py
│   │   │   └── 🐍 __init__.py
│   │   ├── 📁 config
│   │   │   ├── 📁 _helpers
│   │   │   │   ├── 🐍 __init__.py
│   │   │   │   ├── 🐍 cpf.py
│   │   │   │   └── 🐍 phone.py
│   │   │   ├── 📁 database
│   │   │   │   ├── 📁 mongo
│   │   │   │   │   ├── 🐍 __init__.py
│   │   │   │   │   ├── 🐍 base.py
│   │   │   │   │   └── 🐍 mongo.py
│   │   │   │   ├── 📁 postgres
│   │   │   │   │   ├── 🐍 __init__.py
│   │   │   │   │   ├── 🐍 base.py
│   │   │   │   │   └── 🐍 engine.py
│   │   │   │   └── 🐍 __init__.py
│   │   │   ├── 📁 schemas
│   │   │   │   ├── 🐍 __init__.py
│   │   │   │   ├── 🐍 base_output.py
│   │   │   │   └── 🐍 time_stamps.py
│   │   │   ├── 📁 validators
│   │   │   │   ├── 🐍 __init__.py
│   │   │   │   ├── 🐍 cpf.py
│   │   │   │   └── 🐍 phone.py
│   │   │   └── 🐍 __init__.py
│   │   ├── 📁 core
│   │   │   ├── 🐍 __init__.py
│   │   │   ├── 🐍 email.py
│   │   │   ├── 🐍 oauth.py
│   │   │   └── 🐍 security.py
│   │   ├── 📁 invites
│   │   │   ├── 📁 models
│   │   │   │   ├── 🐍 __init__.py
│   │   │   │   └── 🐍 models.py
│   │   │   ├── 📁 routes
│   │   │   │   ├── 🐍 __init__.py
│   │   │   │   └── 🐍 routes.py
│   │   │   ├── 📁 schemas
│   │   │   │   ├── 🐍 __init__.py
│   │   │   │   └── 🐍 schemas.py
│   │   │   ├── 📁 services
│   │   │   │   ├── 🐍 __init__.py
│   │   │   │   └── 🐍 services.py
│   │   │   └── 🐍 __init__.py
│   │   ├── 📁 organizations
│   │   │   ├── 📁 models
│   │   │   │   ├── 🐍 __init__.py
│   │   │   │   ├── 🐍 organization.py
│   │   │   │   └── 🐍 permission.py
│   │   │   ├── 📁 routes
│   │   │   │   ├── 🐍 __init__.py
│   │   │   │   └── 🐍 organization.py
│   │   │   ├── 📁 schemas
│   │   │   │   ├── 🐍 __init__.py
│   │   │   │   ├── 🐍 base.py
│   │   │   │   ├── 🐍 entry.py
│   │   │   │   └── 🐍 output.py
│   │   │   ├── 📁 services
│   │   │   │   ├── 🐍 __init__.py
│   │   │   │   ├── 🐍 organization.py
│   │   │   │   └── 🐍 permission.py
│   │   │   └── 🐍 __init__.py
│   │   ├── 📁 process
│   │   │   ├── 📁 models
│   │   │   │   ├── 🐍 __init__.py
│   │   │   │   ├── 🐍 file.py
│   │   │   │   ├── 🐍 process.py
│   │   │   │   ├── 🐍 pull_request.py
│   │   │   │   └── 🐍 version.py
│   │   │   ├── 📁 routes
│   │   │   │   ├── 🐍 __init__.py
│   │   │   │   ├── 🐍 git_routes.py
│   │   │   │   └── 🐍 process.py
│   │   │   ├── 📁 schemas
│   │   │   │   ├── 🐍 __init__.py
│   │   │   │   ├── 🐍 base.py
│   │   │   │   ├── 🐍 entry.py
│   │   │   │   ├── 🐍 git.py
│   │   │   │   └── 🐍 output.py
│   │   │   ├── 📁 services
│   │   │   │   ├── 🐍 __init__.py
│   │   │   │   ├── 🐍 git_service.py
│   │   │   │   ├── 🐍 pr_service.py
│   │   │   │   └── 🐍 process.py
│   │   │   └── 🐍 __init__.py
│   │   ├── 📁 users
│   │   │   ├── 📁 models
│   │   │   │   ├── 🐍 __init__.py
│   │   │   │   └── 🐍 user.py
│   │   │   ├── 📁 routes
│   │   │   │   ├── 🐍 __init__.py
│   │   │   │   └── 🐍 user_routes.py
│   │   │   ├── 📁 schemas
│   │   │   │   ├── 🐍 __init__.py
│   │   │   │   ├── 🐍 base.py
│   │   │   │   ├── 🐍 entry.py
│   │   │   │   └── 🐍 output.py
│   │   │   ├── 📁 services
│   │   │   │   └── 🐍 user_service.py
│   │   │   └── 🐍 __init__.py
│   │   ├── 🐍 __init__.py
│   │   └── 🐍 main.py
│   ├── ⚙️ .gitignore
│   ├── 📘 alembic commands.docx
│   ├── ⚙️ alembic.ini
│   ├── ⚙️ docker-compose.yml
│   ├── 🐍 main.py
│   ├── 🐍 migrate_avatar.py
│   ├── ⚙️ pyproject.toml
│   └── 📄 uv.lock
├── 📁 frontend
│   ├── 📁 public
│   │   └── 🖼️ vite.svg
│   ├── 📁 src
│   │   ├── 📁 assets
│   │   │   └── 🖼️ react.svg
│   │   ├── 📁 components
│   │   │   ├── 📄 CommitHistory.tsx
│   │   │   ├── 📄 CreateBranchDialog.tsx
│   │   │   ├── 📄 CreateProcessDialog.tsx
│   │   │   ├── 📄 FileBrowser.tsx
│   │   │   ├── 📄 FileContentModal.tsx
│   │   │   ├── 📄 FileUploader.tsx
│   │   │   ├── 📄 InviteDialog.tsx
│   │   │   ├── 📄 Layout.tsx
│   │   │   ├── 📄 Navbar.tsx
│   │   │   └── 📄 OrganizationCard.tsx
│   │   ├── 📁 contexts
│   │   │   ├── 📄 AuthContext.tsx
│   │   │   └── 📄 ThemeContext.tsx
│   │   ├── 📁 pages
│   │   │   ├── 📄 CreateOrganizationPage.tsx
│   │   │   ├── 📄 Dashboard.tsx
│   │   │   ├── 📄 InvitesPage.tsx
│   │   │   ├── 📄 LoginPage.tsx
│   │   │   ├── 📄 NewPullRequestPage.tsx
│   │   │   ├── 📄 OrganizationDetailPage.tsx
│   │   │   ├── 📄 ProfilePage.tsx
│   │   │   ├── 📄 PullRequestDetailPage.tsx
│   │   │   ├── 📄 PullRequestsPage.tsx
│   │   │   ├── 📄 RegisterPage.tsx
│   │   │   ├── 📄 RepositoryPage.tsx
│   │   │   ├── 📄 SearchResultsPage.tsx
│   │   │   ├── 📄 SettingsPage.tsx
│   │   │   └── 📄 VerifyEmailPage.tsx
│   │   ├── 📁 services
│   │   │   ├── 📄 api.ts
│   │   │   ├── 📄 authService.ts
│   │   │   ├── 📄 gitService.ts
│   │   │   ├── 📄 inviteService.ts
│   │   │   ├── 📄 organizationService.ts
│   │   │   ├── 📄 processService.ts
│   │   │   ├── 📄 searchService.ts
│   │   │   └── 📄 userService.ts
│   │   ├── 🎨 App.css
│   │   ├── 📄 App.tsx
│   │   ├── 📄 i18n.ts
│   │   ├── 🎨 index.css
│   │   └── 📄 main.tsx
│   ├── ⚙️ .gitignore
│   ├── 📝 README.md
│   ├── 📄 eslint.config.js
│   ├── 🌐 index.html
│   ├── ⚙️ package-lock.json
│   ├── ⚙️ package.json
│   ├── ⚙️ tsconfig.app.json
│   ├── ⚙️ tsconfig.json
│   ├── ⚙️ tsconfig.node.json
│   └── 📄 vite.config.ts
├── 📁 terraform
│   ├── 📄 main.tf
│   └── 📄 rds.tf
└── 📝 README.md
```


## 🔄 How It Works (Step-by-Step)

The project simulates a Git workflow without using actual Git commands, using a PostgreSQL database to store the file tree:

1.  **Repository Creation**: A "Process" is created with a visibility setting (Public/Private).
2.  **Versioning**: Every save or upload generates a new `Version` (Commit). This version contains a snapshot of the files at that moment.
3.  **Branching**: When you create a branch, it points to a specific `Version`. You can also start an "Empty Branch", which initializes a fresh commit with no files.
4.  **File Tree**: Versions are organized as a directed graph (parent/child relationships). Each version is associated with a set of `Files`.
5.  **Merging (PRs)**: Creating a Pull Request compares a source branch with a target branch. Merging a PR creates a new merge commit on the target branch containing the combined file set.
6.  **Permissions**: Every action (viewing, uploading, merging) is guarded by a permission layer that checks user membership and repository visibility.
