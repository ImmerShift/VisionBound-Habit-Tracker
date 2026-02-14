
# VisionBound Habit Transformation Platform (v2.0)

## 📖 Overview
The **VisionBound Habit Transformation Platform** is a gamified, mobile-first web application designed to operationalize corporate culture and service excellence. Based on the principles of **"Customers Only Want Two Things"** (Good Feelings & Solutions), the app moves training from a one-time event to a daily habit-building practice.

It utilizes a "Card Deck" metaphor where specific principles are sorted, practiced, journaled, and mastered over time.

---

## 🧠 Core Philosophy
The application drives behavior change through a 4-step loop:
1.  **Assess:** Diagnose personal weaknesses using a Tinder-style card sorter.
2.  **Focus:** Practice specific habits daily (Active Habits).
3.  **Reflect:** Journal experiences to lock in learning.
4.  **Connect:** Share wins socially with the team ("Tribe").

### The Two Modes
*   **Service Mode:** For frontline employees. Focuses on customer interaction, empathy, and foundational manners (e.g., "Smile," "Use Names," "Pick up Trash").
*   **Leadership Mode:** For managers. Focuses on strategic vision, team engagement, and culture building (e.g., "See the Future," "Empowerment Transfer").

---

## 🌟 Key Features

### 1. The Assessment (Card Sorter)
*   **Mechanism:** A Tinder-style swipe interface.
*   **Logic:** Users swipe cards Left (**Needs Work**), Up (**Neutral**), or Right (**Mastered**).
*   **Outcome:** Cards swiped "Left" immediately populate the user's "Daily Focus" list, creating a personalized curriculum based on actual gaps.

### 2. Daily Focus & Journaling
*   **Active Habits:** Users work on 1-3 specific habits at a time.
*   **Visual Tracking:** Progress rings show the 21-day streak required to "Master" a habit.
*   **Smart Journaling:** Users cannot simply check a box. They must write a reflection on how they applied the principle.
*   **AI Validation:** The journaling engine uses an LLM to verify if the entry actually demonstrates the principle before awarding points.

### 3. VisionAI Consultant (Emergency Mode)
*   **Purpose:** Real-time performance support for difficult situations.
*   **Function:** Users open the "Lifebuoy" FAB (Floating Action Button) and describe a scenario (e.g., "An angry guest is yelling about a late room").
*   **AI Output:** Using Google Gemini, the app generates:
    1.  **A Script:** Exactly what to say (Good Feelings + Solution).
    2.  **Coach's Whisper:** The "Why" behind the psychology.
    3.  **Recommended Principle:** Links to a specific card in the library (e.g., "L.A.S.T. Framework").

### 4. Tribe Feed (Social)
*   **Social Proof:** An Instagram-style feed where employees share wins.
*   **Manager Shoutouts:** Managers can highlight specific log entries to the whole company.
*   **Milestones:** Automated posts when users hit 7-day streaks or master a card.
*   **Gamification:** Users can "High Five" (Like) and comment on posts.

### 5. Gamification & Rewards
*   **VisionScore™:** A real-time aggregate score (0-100) based on consistency, mastery, and social contribution.
*   **XP System:** Users earn Experience Points (XP) for logging habits and maintaining streaks.
*   **Rewards Shop:** XP can be redeemed for real-world perks (e.g., "Free Coffee," "VIP Parking," "Extra Day Off").
*   **Heatmap:** GitHub-style visual history of consistency.

### 6. Manager Command Center
*   **Team Roster:** View all employees and their current status.
*   **Crisis Detection:** AI analyzes journal logs to flag keywords like "angry," "fail," or "upset" so managers can proactively recover service failures.
*   **Behavioral Trends:** Analytics on which habits are being practiced most.
*   **Inventory Management:** Add/Remove items from the Rewards Shop.

### 7. Card Library
*   **Index:** A searchable, filterable grid of all principles available in the system.
*   **Immersive Cards:** 3D flip animations showing the principle on the front and the quote/wisdom/tracker on the back.

---

## 🛠 Technical Architecture

### Tech Stack
*   **Frontend:** React 19, TypeScript, Vite.
*   **Styling:** Tailwind CSS.
*   **Animations:** Framer Motion (complex layout transitions, swipe physics, 3D card flips).
*   **Icons:** Lucide React.
*   **AI:** Google GenAI SDK (`@google/genai`) accessing Gemini 2.5/3.0 models.

### Data Structure (Mock)
*   **Persistence:** Currently uses `localStorage` to persist user sessions, habit states, and journal logs across reloads.
*   **Types:**
    *   `CardData`: Static content for principles.
    *   `ActiveHabit`: Dynamic user state (streak, last logged date).
    *   `UserStats`: XP, Level, Subscription info.

### AI Integration Details
The app leverages **Google Gemini** in two specific areas:
1.  **Emergency Modal:** Context-aware script generation based on the "L.A.S.T." protocol (Listen, Apologize, Solve, Thank).
2.  **Journal Validation (Mocked/Planned):** Analyzing user text to ensure they aren't just typing gibberish to game the streak system.

---

## 🚀 User Flow Example

1.  **Onboarding:** User logs in (AuthView) and selects their mode (Service/Leadership).
2.  **Sorting:** User swipes through 10-30 cards. They realize they struggle with "Greeting within 10 seconds." They swipe Left.
3.  **Action:** This card appears in their **Daily Focus**.
4.  **Execution:** During their shift, the user consciously greets people quickly.
5.  **Logging:** At the end of the shift, they tap the card, write a journal entry about a specific interaction.
6.  **Reward:** The app celebrates the log, increments their streak to 1/21, and awards 50 XP.
7.  **Mastery:** After 21 days of logging, the card moves to the **Trophy Room**, and the user picks a new habit.
