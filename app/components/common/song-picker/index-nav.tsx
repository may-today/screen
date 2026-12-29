/** 右侧的首字母索引，点字母跳到那一组 */
export function IndexNav({ letters, onJump }: { letters: string[]; onJump: (letter: string) => void }) {
  return (
    <nav
      aria-label="按首字母跳转"
      className="absolute inset-y-1 right-0.5 z-2 flex w-6 flex-col justify-center text-[0.6875rem] font-medium text-muted-foreground"
    >
      {letters.map((letter) => (
        <button
          key={letter}
          type="button"
          className="min-h-0 shrink grow-0 basis-5.25 rounded-sm leading-none outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:text-highlight"
          onClick={() => onJump(letter)}
        >
          {letter}
        </button>
      ))}
    </nav>
  )
}
