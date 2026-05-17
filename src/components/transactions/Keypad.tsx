const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '000'];

interface KeypadProps {
  onPress: (key: string) => void;
}

export function Keypad({ onPress }: KeypadProps) {
  return (
    <div className="keypad" aria-label="Custom numeric keypad">
      {keys.map((key) => (
        <button key={key} type="button" className="keypad-button" onClick={() => onPress(key)}>
          {key}
        </button>
      ))}
      <button type="button" className="keypad-button keypad-delete" onClick={() => onPress('DEL')}>
        ⌫
      </button>
    </div>
  );
}
