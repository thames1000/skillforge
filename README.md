# skillforge
TODO:
Yesss, okay, Node + TS + Bun is a *chef’s kiss* choice for this.

Let’s lock in:

* A folder structure that can grow into **CLI + web + mobile + desktop**
* Clear **Stage 0 (MVP CLI)** requirements
* Clear **Version 1** requirements (a bit juicier, still CLI-focused but future-proof)

---

## 🗂 Monorepo Layout (Bun + TS)

We’re going to treat this as a little monorepo so future apps (web/mobile/desktop) can all reuse the same core logic.

```txt
skillforge/
    bunfig.toml
    package.json
    tsconfig.base.json
    README.md

    apps/
        cli/
            package.json
            tsconfig.json
            src/
                index.ts    # CLI entrypoint
                cli.ts    # CLI parsing / routing
                commands/
                    initProfile.ts
                    listSkills.ts
                    addXp.ts
                    viewProfile.ts
                adapters/
                    fileProfileStore.ts # binds core interfaces to JSON file storage

    packages/
        core/
            package.json
            tsconfig.json
            src/
                index.ts    # exports public API
                models/
                    Skill.ts
                    Profile.ts
                services/
                    levelingService.ts    # XP → level logic
                    profileService.ts     # operations on Profile (add XP, add skill, etc.)
                types/
                    index.ts    # shared TS types / interfaces

        persistence/
            package.json
            tsconfig.json
            src/
                index.ts
                ProfileStore.ts    # interface for loading/saving profiles
                implementations/
                    FileProfileStore.ts # concrete JSON-file implementation
                    InMemoryStore.ts    # for testing

    # (Future)
    # apps/web/    -> React/Next/TanStack/etc.
    # apps/mobile/    -> React Native / Expo
    # apps/desktop/    -> Electron or Tauri front-end
```

You don’t *have* to create all the packages immediately, but designing it this way means when you add `apps/web` later, it just imports from `@skillforge/core` and everything Just Works™.

---

## 🎯 Stage 0 – MVP CLI Requirements

### Goal

A **simple, local CLI** that:

* Tracks a profile, skills, XP, and levels
* Saves/loads from a local JSON file
* Is easy to refactor into shared packages later (we’re already planning for that).

Think: “super baby SkillForge,” but structurally clean.

---

### 1. Data Model (Stage 0)

#### `Skill`

* `id: string`
* `name: string`
* `level: number`
* `xp: number`

Stage 0 can use a *simple leveling rule*, like:

* Level = `floor(xp / 100)` (or 0–99 → level 1, etc.)
* Or you compute level with a function in `levelingService`.

#### `Profile`

* `id: string`
* `name: string` (your “player name”)
* `createdAt: string` (ISO timestamp)
* `skills: Skill[]`

---

### 2. Storage (Stage 0)

**File-based JSON**, no DB yet.

* Default path: `~/.skillforge/profile.json` (or `./data/profile.json` inside project, up to you).
* On every change (add XP, add skill, etc.), persist the profile.

Operations you need:

* `loadProfile(): Profile | null`
* `saveProfile(profile: Profile): void`

In Stage 0, this can live directly in `apps/cli/src/adapters/fileProfileStore.ts`.
Later, it moves into `packages/persistence`.

---

### 3. CLI UX + Commands (Stage 0)

The CLI should be a single entrypoint:

```bash
skillforge <command> [options]
```

Minimum commands:

1. `skillforge init`

   * **Behavior**:

     * If no profile exists, prompt:

       * “Enter profile name:”
     * Create a new profile with:

       * `name`
       * Empty `skills` array
       * `createdAt`
     * Save it.
   * If profile already exists:

     * Warn: “Profile already exists. Use --force to overwrite.”
     * `skillforge init --force` overwrites.

2. `skillforge add-skill <name>`

   * Adds a new skill with:

     * `id` = slug or UUID
     * `name` = user input
     * `level = 1`, `xp = 0`
   * Fails if:

     * No profile exists
     * Skill with that name already exists (unless we allow duplicates, I’d say no)

3. `skillforge list-skills`

   * Prints a table or simple text list:

     * `Name | Level | XP`
   * Handles:

     * No profile case → “No profile found. Run ‘skillforge init’ first.”
     * No skills → “No skills yet. Add one using 'skillforge add-skill <name>'.”

4. `skillforge add-xp <skillName> <amount>`

   * Adds XP to the named skill.
   * Recalculate `level` using the leveling logic.
   * Print:

     * Old level → new level
     * “Skill ‘Coding’ gained 50 XP (Level 3 → Level 4)”

5. `skillforge profile`

   * Shows high-level profile info:

     * Name
     * Created date
     * Number of skills
     * Optionally total XP across all skills

---

### 4. Technical Requirements (Stage 0)

* **Language**: TypeScript, strict mode enabled.

* **Runtime**: Bun (but keep Node compatibility in mind).

* **Build**:

  * Use `tsconfig.base.json` and a per-app `tsconfig.json`.
  * Simple `bun run dev` / `bun run build` / `bun run start` scripts.

* **Error handling**:

  * Graceful messages: no raw stack traces for user mistakes.
  * Example: “Skill ‘X’ not found” instead of crashing.

* **Code structure**:

  * `apps/cli/src/`:

    * `index.ts`: wire up Bun/Node process → parse CLI args → call CLI router.
    * `cli.ts`: map commands → functions.
    * `commands/`: each file = one command handler.
    * `adapters/fileProfileStore.ts`: file I/O wrapper.

* **Testing (optional but ideal even in Stage 0)**:

  * At least unit tests for:

    * leveling function
    * profile operations (add skill, add XP)
  * Using `bun test` or `vitest` (Bun has built-in test runner now).

---

## 🚀 Version 1 – “SkillForge+” Requirements

Version 1 is still primarily CLI, but:

* The domain model gets richer.
* We design everything assuming **web/mobile** will use the same core logic later.

Think of v1 as: “Solid CLI app I’d actually use”, plus **proper package separation**.

---

### 1. Monorepo Structure Becomes Real

For v1, we **actually** split into packages:

* `packages/core`:

  * Pure domain logic: **no file system, no CLI, no Bun-specific code**.
  * Contains:

    * Models (`Skill`, `Profile`, etc.)
    * Services (`levelingService`, `profileService`, `taskService` if added)
    * Types

* `packages/persistence`:

  * Interfaces and common persistence logic:

    * `ProfileStore` interface
    * `FileProfileStore` implementation
  * Still local-only in v1, but ready for:

    * `ApiProfileStore` later (for remote server)
    * `SqlProfileStore` (SQLite/postgres) if you want.

* `apps/cli`:

  * Only wires user input → core services → persistence.

This separation is what makes it trivial, later, to:

* Have a React web app import the same `@skillforge/core` and `@skillforge/persistence`.
* Build mobile & desktop around it.

---

### 2. Data Model (Version 1)

We expand the model a bit.

#### `Skill` (bumped)

* `id: string`
* `name: string`
* `category?: "physical" | "mental" | "creative" | "other"` (optional)
* `level: number`
* `xp: number`
* `createdAt: string`

#### `Profile`

* `id: string`
* `name: string`
* `createdAt: string`
* `skills: Skill[]`
* `settings: ProfileSettings`

#### `ProfileSettings`

* `levelCurve: "linear" | "osrs-like" | "custom"` (for future)
* `xpPerLevelBase: number` (only used by linear)
* `timezone?: string`
* `defaultSkillCategory?: string`

*(You don’t have to implement all curve types in v1, but you can wire the field in now.)*

---

### 3. Leveling Logic (Version 1)

In Stage 0 we can cheat; in v1 we formalize it:

* `levelingService` exposes:

  * `xpToLevel(xp: number, settings: ProfileSettings): number`
  * `levelToTotalXp(level: number, settings: ProfileSettings): number`

Implement:

* **Linear**: e.g. total XP = `level^2 * base`
* Optional: “OSRS-like” approx curve (you can stub it at first).

All XP/level-related operations use this service, so later:

* Changing curves doesn’t require rewriting everything.

---

### 4. New Features in the CLI (Version 1)

Keep all Stage 0 commands, plus:

1. `skillforge set-settings`

   * Interactive mode to:

     * Choose level curve.
     * Set base XP per level for linear.
   * Save to profile.

2. `skillforge rename-skill <oldName> <newName>`

   * Update skill name.
   * Preserve XP/level.

3. `skillforge delete-skill <name> --confirm`

   * Soft delete or hard delete (your choice, but in v1 hard delete is fine).
   * Requires explicit `--confirm` to avoid accidents.

4. `skillforge history` (optional but very useful for later UI)

   * If you’re up for it, add a simple log file or log array in profile:

     * `events: SkillEvent[]`
   * `SkillEvent`:

     * `timestamp`
     * `type: "XP_GAIN" | "SKILL_CREATED" | ...`
     * `skillId`
     * `amount?: number`
   * `history` prints last N events.

5. `skillforge export [--format json] [--out path]`

   * Export profile to:

     * JSON (v1)
     * Future: YAML/CSV.
   * This will be super handy when you build:

     * Web UI → import older profiles.
     * Mobile → sync from exported file.

---

### 5. Non-Functional Requirements (Version 1)

* **Core package is fully environment-agnostic**

  * No `fs`, no `process`, no Bun-specific globals.
  * This is the code you’ll reuse in:

    * Web frontend (React)
    * Mobile (React Native)
    * Desktop UIs (Electron/Tauri)

* **TS strictness**

  * `strict: true`
  * No `any` except in very controlled escape hatches.

* **Basic test coverage**

  * `packages/core`:

    * Leveling logic tests.
    * Profile operations (add skill / add XP / rename / delete).
  * `packages/persistence`:

    * File store integration tests (can be simple).

* **Config**

  * `tsconfig.base.json` in root.
  * Each app/package extends it.
  * `paths` in tsconfig to allow imports like:

    * `@skillforge/core`
    * `@skillforge/persistence`

---

## 🌉 How This Sets You Up for Web/Mobile/Desktop

You’re basically doing future-you a huge favor:

* **Web app (later)**:

  * `apps/web` imports `@skillforge/core` for all domain logic.
  * API or local storage uses `@skillforge/persistence` implementations.

* **Mobile app (React Native / Expo)**:

  * Same story: reuse `core` for skills/leveling/profile logic.

* **Desktop (Electron/Tauri)**:

  * Wrap the web UI or build a separate front-end.
  * Still uses the same core + persistence.

---

If you want, next step I can:

* Turn these requirements into a **checklist-style roadmap** (Stage 0 → v1 tasks),
* Or start writing the actual **`package.json`, `tsconfig`s, and skeleton TypeScript files** so you can drop it straight into a repo and go.
