# Design

## Idea

The site is a code explorer, as it always was. Each page is a file, and each file has a real address. The redesign keeps that identity and removes what made it slow to use.

| Before | Now |
| --- | --- |
| Boot screen and typing animations before the content | Content is in the page HTML and shows at once |
| One address for everything | A page for each file, with working back button and links |
| Jobs hidden in the source control panel | `experience.log`, a vertical git tree with one line per entry. A job, study or program opens as a pull request that is merged when it ends, and a hackathon or certificate opens as a commit |
| Skills as a list of badges | Each skill links to the jobs, projects and certificates that use it |
| Desktop layout squeezed onto phones | Bottom navigation and a file drawer on phones |
| No search | Ctrl K or Command K searches files, jobs, skills and certificates |

## Who it is for

1. Recruiters check the current role, the history and the resume. The home page answers all of it in one scroll, without using the explorer.
2. Engineers check whether a skill has work behind it, and look at the code.
3. Collaborators find the email address.

## The code theme

- The file tree, tabs and activity bar keep their places from the first version, with the explorer on the right.
- Each file opens in Preview. Source shows the same data as code, in the language of that project.
- Text sits on a 28 px line grid, so the line numbers match the lines.
- The explorer is navigation, not a costume. Every control works.

## The typing test

A dark, angular starfighter with glowing edges flies over a rolling planet with real highlighted code printed on it. It leaves two light trails and an exhaust made of characters. The rolling planet is inspired by The Aviator by EPIC Agency. In the typing test, speed drives the ship, each correct key leaves the engine as that character, a mistake throws red characters and shakes the ship, and a finished snippet earns a barrel roll that twists the trails into a spiral. The file name follows the chosen language.

- The clock starts with the first key. Indentation fills itself in.
- Best scores stay in the browser, per language and duration.
- The scene has a pause button, stops off screen and starts paused under reduced motion.

## Color

Tokens are at the top of `app/globals.css`. They are the original light palette and the original Tokyo Night style dark palette, with contrast raised where text did not reach 4.5 to 1.

Syntax colors carry meaning: green for jobs and strings, blue for links and projects, orange for certificates, cyan for keys.

## Type

JetBrains Mono for everything, as before. Lines of prose stay under about 80 characters.

## Motion

Dialogs appear in 160 ms and buttons press in 120 ms. Nothing animates on scroll. Reduced motion turns all of it off.
