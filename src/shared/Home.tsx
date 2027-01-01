// === HOME SCREEN ===
// Title, theme picker and the grid of 10 game cards.
import { useState, type CSSProperties } from "react";
import { useAudio } from "../audio/useAudio";
import { GAMES, gameTitle, type GameDef, type GameId } from "../games/registry";
import { ThemeContext } from "../themes/ThemeContext";
import { Sprite } from "../themes/sprites/Sprite";
import {
  THEMES,
  THEME_ORDER,
  themeVars,
  type ThemeChoice,
  type ThemeName,
} from "../themes/themes";
import { GameIcon } from "./GameIcon";
import { useTheme } from "../themes/ThemeContext";
import {
  STICKERS,
  StickerArt,
  StickerBook,
  collectedCount,
  loadCollection,
  type Collection,
} from "./stickers";
import { CheckIcon } from "./icons";

interface Props {
  choice: ThemeChoice;
  themeForGame: (id: GameId) => ThemeName;
  onChooseTheme: (choice: ThemeChoice) => void;
  onPlay: (id: GameId) => void;
  /** Which set of games shows: mouse or keyboard */
  section: Device;
  onSection: (section: Device) => void;
}

type Device = GameDef["device"];

/** The section picker. New sections (e.g. touchpad) just need a label and an icon here. */
const SECTIONS: { id: Device; label: string }[] = [
  { id: "mouse", label: "Mouse games" },
  { id: "keyboard", label: "Keyboard games" },
];

function SectionPicker({
  section,
  onSection,
}: {
  section: Device;
  onSection: (s: Device) => void;
}) {
  return (
    <div
      className="mx-auto flex gap-1 rounded-full bg-(--surface) p-1.5 shadow-md"
      role="tablist"
      aria-label="Game type"
    >
      {SECTIONS.map((s) => {
        const on = section === s.id;
        return (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={on}
            data-testid={`section-${s.id}`}
            onClick={() => onSection(s.id)}
            className={`flex cursor-pointer items-center gap-2 rounded-full px-6 py-2.5 text-xl font-extrabold transition hover:scale-105 ${
              on
                ? "bg-(--accent) text-(--accent-text) shadow-md"
                : "opacity-75 hover:opacity-100"
            }`}
          >
            <DeviceIcon device={s.id} size={30} />
            {s.label}
          </button>
        );
      })}
    </div>
  );
}

function DeviceIcon({
  device,
  size = 18,
}: {
  device: "mouse" | "keyboard";
  size?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      {device === "mouse" ? (
        <>
          <rect
            x="6"
            y="3"
            width="12"
            height="18"
            rx="6"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
          />
          <path d="M12 3 V10" stroke="currentColor" strokeWidth="2" />
        </>
      ) : (
        <>
          <rect
            x="2"
            y="6"
            width="20"
            height="12"
            rx="2"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M6 10h1M10 10h1M14 10h1M18 10h0M7 14h10"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}

function DiceIcon({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect
        x="5"
        y="5"
        width="30"
        height="30"
        rx="7"
        fill="#fff"
        stroke="#1f2937"
        strokeWidth="2"
      />
      {[
        [13, 13],
        [27, 13],
        [20, 20],
        [13, 27],
        [27, 27],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3" fill="#ec4899" />
      ))}
    </svg>
  );
}

/** Forest / Space / Farm / Random. Picking Random again re-rolls each game's theme. */
function ThemePicker({
  choice,
  onChoose,
}: {
  choice: ThemeChoice;
  onChoose: (c: ThemeChoice) => void;
}) {
  const button = (selected: boolean) =>
    `flex cursor-pointer items-center gap-2 rounded-full py-1.5 pr-4 pl-1.5 text-lg font-bold transition hover:scale-105 ${
      selected
        ? "bg-(--accent) text-(--accent-text) shadow-md"
        : "opacity-80 hover:opacity-100"
    }`;

  return (
    <div
      className="flex flex-wrap gap-1 rounded-full bg-(--surface) p-1.5 shadow-md"
      role="group"
      aria-label="Theme"
    >
      {THEME_ORDER.map((name) => (
        <ThemeContext.Provider key={name} value={THEMES[name]}>
          <button
            type="button"
            className={button(choice === name)}
            aria-pressed={choice === name}
            data-testid={`theme-${name}`}
            onClick={() => onChoose(name)}
          >
            <Sprite name="mascot" size={32} />
            {THEMES[name].label}
          </button>
        </ThemeContext.Provider>
      ))}
      <button
        type="button"
        className={button(choice === "random")}
        aria-pressed={choice === "random"}
        data-testid="theme-random"
        title={
          choice === "random"
            ? "Shuffle again"
            : "A different theme for each game"
        }
        onClick={() => onChoose("random")}
      >
        <DiceIcon size={32} />
        {choice === "random" ? "Shuffle" : "Random"}
      </button>
    </div>
  );
}

/** Opens the sticker book: every sticker earned so far, and shadows of the rest. */
function StickerBookButton() {
  const theme = useTheme();
  const [book, setBook] = useState<Collection | null>(null);
  const count = collectedCount(loadCollection());
  const cover = STICKERS.find((s) => s.theme === theme.name) ?? STICKERS[0];
  return (
    <>
      <button
        type="button"
        onClick={() => setBook(loadCollection())}
        data-testid="open-sticker-book"
        data-count={count}
        className="flex cursor-pointer items-center gap-2 rounded-full bg-(--surface) py-1.5 pr-4 pl-2 text-lg font-bold shadow-md transition hover:scale-105"
      >
        <StickerArt sticker={cover} size={36} />
        My stickers
      </button>
      {book && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          onClick={() => setBook(null)}
        >
          <div
            className="animate-pop flex max-h-full flex-col items-center gap-5 overflow-auto rounded-[2.5rem] bg-(--surface) px-8 py-8 text-(--text) shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-4xl font-extrabold">Your sticker book</h2>
            <StickerBook collection={book} on={theme} size={56} />
            <button
              type="button"
              onClick={() => setBook(null)}
              data-testid="close-sticker-book"
              aria-label="Close the sticker book"
              className="flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center rounded-full bg-(--accent) text-(--accent-text) shadow-lg transition hover:scale-110"
            >
              <CheckIcon />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function Home({
  choice,
  themeForGame,
  onChooseTheme,
  onPlay,
  section,
  onSection,
}: Props) {
  const audio = useAudio();
  const random = choice === "random";

  return (
    <div className="mx-auto flex min-h-full max-w-6xl flex-col gap-8 px-6 py-8">
      <header className="flex flex-wrap items-center gap-4">
        {random ? (
          <DiceIcon size={72} />
        ) : (
          <Sprite name="mascot" size={72} animated />
        )}
        <div>
          <h1 className="text-4xl font-extrabold sm:text-5xl">
            Kids Computer Skills
          </h1>
          <p className="text-lg opacity-80">Pick a game to play!</p>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-3">
          <StickerBookButton />
          <ThemePicker choice={choice} onChoose={onChooseTheme} />
        </div>
      </header>

      <SectionPicker section={section} onSection={onSection} />

      <ul
        className="grid grid-cols-2 gap-5 md:grid-cols-3"
        data-testid="game-grid"
        data-section={section}
      >
        {GAMES.filter((g) => g.device === section).map((game, i) => {
          const themeName = themeForGame(game.id);
          return (
            // Each card carries its game's theme, so Random mode shows a mix.
            <ThemeContext.Provider key={game.id} value={THEMES[themeName]}>
              <li>
                <button
                  type="button"
                  onClick={() => onPlay(game.id)}
                  onMouseEnter={audio.hover}
                  data-testid={`card-${game.id}`}
                  data-card-theme={themeName}
                  style={themeVars(THEMES[themeName]) as CSSProperties}
                  className="flex h-full w-full cursor-pointer flex-col items-center gap-2 rounded-3xl bg-(--surface) p-5 text-center text-(--text) shadow-lg ring-(--accent) transition hover:-translate-y-1 hover:scale-105 hover:shadow-2xl hover:ring-4"
                >
                  <span className="flex w-full items-center justify-between text-sm font-extrabold">
                    <span className="opacity-60">{i + 1}</span>
                    {random && <Sprite name="mascot" size={30} />}
                  </span>
                  <GameIcon id={game.id} size={88} />
                  <span className="text-xl leading-tight font-extrabold">
                    {gameTitle(game, themeName)}
                  </span>
                  <span className="opacity-75">{game.skill}</span>
                </button>
              </li>
            </ThemeContext.Provider>
          );
        })}
      </ul>
    </div>
  );
}
