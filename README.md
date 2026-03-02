# NotToDo

A full-stack **React Native** task management app with a **NestJS** backend, **MongoDB** database, and **Firebase Authentication**.

---

## Tech Stack

| Layer        | Technology                                           |
|------------- |------------------------------------------------------|
| **Mobile**   | React Native 0.73 (CLI), TypeScript, Hermes          |
| **State**    | Redux Toolkit (memoised selectors via createSelector) |
| **UI**       | react-native-reanimated, react-native-vector-icons   |
| **Navigation** | React Navigation 6 (Native Stack + Bottom Tabs)    |
| **Backend**  | NestJS 10, Mongoose, Passport JWT                    |
| **Database** | MongoDB 7                                            |
| **Auth**     | Firebase Authentication + JWT                        |
| **Storage**  | react-native-mmkv (encrypted local storage)          |
| **Notifications** | @notifee/react-native                           |

## Features

- **Authentication** - Register / Login with Firebase Auth; JWT tokens for API requests
- **CRUD Todos** - Create, read, update, delete tasks with title, description, priority, category, deadline, scheduled date, and tags
- **Smart Sorting** - Weighted algorithm combining priority (40%), deadline urgency (45%), and task age (15%)
- **Filtering** - By status (All / Active / Completed / Overdue), category, and full-text search
- **Dark / Light Theme** - Toggle in settings, persisted across sessions
- **Deadline Reminders** - Local push notifications via Notifee
- **Pull-to-Refresh** - Keeps data in sync with the backend
- **Adaptive App Icon** - Custom vector drawable icon with Android adaptive icon support

---

## Project Structure

```
Mod17/
├── src/                          # React Native app source
│   ├── App.tsx                   # Root component (Redux + Navigation)
│   ├── api/                      # Axios HTTP layer
│   │   ├── axiosInstance.ts      # Configured Axios with JWT interceptors
│   │   ├── authApi.ts            # Auth API calls
│   │   └── todoApi.ts            # Todo CRUD API calls
│   ├── components/
│   │   ├── ui/                   # Reusable glass UI components
│   │   │   ├── GlassCard.tsx     # Core glass card (blur + gradient)
│   │   │   ├── GlassInput.tsx    # Floating label input
│   │   │   ├── GlassButton.tsx   # Gradient button with variants
│   │   │   ├── AnimatedBackground.tsx  # Gradient + floating orbs
│   │   │   ├── PriorityBadge.tsx # Color-coded priority pill
│   │   │   ├── GlassChip.tsx     # Selectable chip
│   │   │   └── LoadingOverlay.tsx # Glass loading indicator
│   │   └── todo/                 # Task-specific components
│   │       ├── TodoItem.tsx      # Task list item card
│   │       ├── FilterBar.tsx     # Status + category filters
│   │       ├── SortSelector.tsx  # Sort option chips
│   │       ├── TaskStats.tsx     # Dashboard stats card
│   │       ├── SearchBar.tsx     # Debounced search
│   │       └── EmptyState.tsx    # Empty list state
│   ├── constants/
│   │   ├── colors.ts             # Color palette (dark/light themes)
│   │   ├── theme.ts              # Spacing, typography, glass config
│   │   └── config.ts             # API URL, sort weights, limits
│   ├── hooks/
│   │   ├── useAuth.ts            # Auth convenience hook
│   │   ├── useTodos.ts           # Todos hook with notifications
│   │   └── useDebounce.ts        # Generic debounce hook
│   ├── navigation/
│   │   ├── AuthStack.tsx         # Login/Register stack
│   │   ├── MainTabs.tsx          # Bottom tabs (Home, Add, Settings)
│   │   └── RootNavigator.tsx     # Conditional auth/main flow
│   ├── screens/
│   │   ├── auth/
│   │   │   ├── LoginScreen.tsx   # Login with error shake animation
│   │   │   └── RegisterScreen.tsx # Register with password strength
│   │   ├── home/
│   │   │   └── HomeScreen.tsx    # Main task list + filters + stats
│   │   ├── todo/
│   │   │   ├── AddTodoScreen.tsx # Task creation form
│   │   │   └── TodoDetailScreen.tsx # Task detail/edit view
│   │   └── settings/
│   │       └── SettingsScreen.tsx # Theme, notifications, logout
│   ├── store/
│   │   ├── index.ts              # Redux store configuration
│   │   ├── hooks.ts              # Typed useDispatch/useSelector
│   │   └── slices/
│   │       ├── authSlice.ts      # Auth state + Firebase thunks
│   │       ├── todoSlice.ts      # Todos state + CRUD thunks
│   │       └── uiSlice.ts        # Theme + notifications prefs
│   ├── types/
│   │   ├── todo.ts               # Todo, Priority, Category types
│   │   ├── user.ts               # User, AuthState types
│   │   └── navigation.ts         # Navigation param types
│   └── utils/
│       ├── dateHelpers.ts        # Date formatting + urgency
│       ├── notifications.ts      # Notifee scheduling
│       ├── sorting.ts            # Smart sort algorithm
│       ├── storage.ts            # MMKV instance
│       └── validators.ts         # Form validation helpers
│
├── backend/                      # NestJS backend
│   ├── src/
│   │   ├── main.ts              # Boot + Swagger setup
│   │   ├── app.module.ts        # Root module (Mongo + Firebase)
│   │   ├── auth/
│   │   │   ├── auth.module.ts   # Auth module
│   │   │   ├── auth.controller.ts # POST /login, GET /profile
│   │   │   ├── auth.service.ts  # Firebase verify + JWT issue
│   │   │   ├── jwt.strategy.ts  # Passport JWT strategy
│   │   │   ├── jwt-auth.guard.ts # Auth guard
│   │   │   └── dto/
│   │   │       └── login.dto.ts # Login request DTO
│   │   ├── users/
│   │   │   ├── users.module.ts
│   │   │   ├── users.service.ts
│   │   │   └── user.schema.ts   # User MongoDB schema
│   │   └── todos/
│   │       ├── todos.module.ts
│   │       ├── todos.controller.ts # Full CRUD + toggle
│   │       ├── todos.service.ts    # Biz logic + smart sort
│   │       ├── todo.schema.ts      # Todo MongoDB schema
│   │       └── dto/
│   │           ├── create-todo.dto.ts
│   │           └── update-todo.dto.ts
│   ├── package.json
│   ├── tsconfig.json
│   ├── tsconfig.build.json
│   ├── nest-cli.json
│   └── .env.example
│
├── package.json
├── tsconfig.json
├── babel.config.js
├── metro.config.js
├── app.json
├── index.js
└── .gitignore
```

---

## Smart Sorting Algorithm

The app uses a composite scoring algorithm to automatically prioritize tasks:

```
Score = 0.40 × Priority + 0.45 × Deadline_Urgency + 0.15 × Age
```

| Component | Weight | Logic |
|-----------|--------|-------|
| **Priority** | 40% | Critical=1.0, High=0.75, Medium=0.5, Low=0.25 |
| **Deadline Urgency** | 45% | Overdue=1.0, <2h=0.95, <6h=0.85, <24h=0.7, <3d=0.5, <7d=0.3, else=0.1 |
| **Age** | 15% | Hours since creation / 168 (caps at 1 week) — prevents task starvation |

Completed tasks are always sorted to the bottom.

---

## How to Run

### Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| **Node.js** | ≥18.x | JavaScript runtime |
| **npm** or **yarn** | Latest | Package manager |
| **MongoDB** | ≥6.x | Database (local or Atlas) |
| **Android Studio** | Latest | Android emulator + SDK |
| **Xcode** | ≥15 (macOS only) | iOS build tools |
| **JDK** | 17 | Android builds |
| **Firebase Project** | — | Authentication provider |

---

### Step 1: Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/) and create a new project
2. Enable **Email/Password** authentication under **Authentication > Sign-in method**
3. **For Android:**
   - Register your app (package name: `com.todoglass`)
   - Download `google-services.json` and place it in `android/app/`
4. **For iOS:**
   - Register your app (bundle ID: `com.todoglass`)
   - Download `GoogleService-Info.plist` and add it to the Xcode project
5. **For Backend:**
   - Go to **Project Settings > Service Accounts**
   - Click **Generate new private key**
   - Save as `firebase-service-account.json` in the `backend/` folder

---

### Step 2: Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create .env from example
cp .env.example .env

# Edit .env with your values:
#   MONGODB_URI=mongodb://localhost:27017/todoglass
#   JWT_SECRET=<your-strong-random-secret>
#   FIREBASE_SERVICE_ACCOUNT_PATH=./firebase-service-account.json
#   PORT=3000

# Make sure MongoDB is running locally, or use MongoDB Atlas connection string

# Start the development server
npm run start:dev
```

The API will be available at:
- **API:** `http://localhost:3000/api`
- **Swagger Docs:** `http://localhost:3000/api/docs`

---

### Step 3: React Native App Setup

```bash
# From the project root (Mod17/)
npm install

# For iOS only (macOS):
cd ios && pod install && cd ..
```

---

### Step 4: Run the App

#### Android

```bash
# Start Metro bundler
npx react-native start

# In another terminal — run on Android emulator/device
npx react-native run-android
```

#### iOS (macOS only)

```bash
# Start Metro bundler
npx react-native start

# In another terminal
npx react-native run-ios
```

---

### API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/login` | No | Exchange Firebase token for JWT |
| `GET` | `/api/auth/profile` | JWT | Get current user profile |
| `GET` | `/api/todos` | JWT | Get all tasks (smart sorted) |
| `POST` | `/api/todos` | JWT | Create a new task |
| `GET` | `/api/todos/:id` | JWT | Get task by ID |
| `PUT` | `/api/todos/:id` | JWT | Update a task |
| `PATCH` | `/api/todos/:id/toggle` | JWT | Toggle completion |
| `DELETE` | `/api/todos/:id` | JWT | Delete a task |

Full interactive documentation available at **`/api/docs`** (Swagger UI).

---

### Troubleshooting

| Issue | Solution |
|-------|----------|
| **Metro bundler errors** | Clear cache: `npx react-native start --reset-cache` |
| **Android build fails** | Ensure JDK 17 and Android SDK 34 are installed |
| **Firebase not working** | Verify `google-services.json` is in `android/app/` |
| **Backend can't connect to MongoDB** | Check `MONGODB_URI` in `.env` and ensure MongoDB is running |
| **API calls failing on Android emulator** | The app uses `10.0.2.2:3000` which maps to host `localhost` |
| **iOS pod install fails** | Run `cd ios && pod install --repo-update` |

---

## Architecture Notes

- **Memoised selectors** - `selectFilteredTodos` and `selectTaskStats` use `createSelector` from Redux Toolkit to avoid unnecessary re-renders
- **Session restore** - On app launch, the token is read from MMKV and validated; a loading spinner is shown during this check
- **SearchBar stability** - Uses a ref-based pattern (`onSearchRef`) to avoid infinite render loops from callback prop changes
- **Smart sort** - Combines priority weight (40%), deadline urgency (45%), and task age (15%) into a single score
- **Adaptive icon** - Uses Android vector drawables for crisp icons at any resolution
- **Vector icons** - All UI icons use Ionicons from react-native-vector-icons (no emojis)

## License

MIT
