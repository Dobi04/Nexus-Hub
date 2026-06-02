import { PageHeader } from "../ui/UI";

type IconPickerProps = {
    current: string;
    onSelect: (icon: string) => void;
    onClose: () => void;
};

const icons = ["🕮", "☕︎", "◈", "⬡", "◎", "✦", "⊹", "⟠", "✿","✭", "⍣", "◐", "⬢", "❋", "⌘"];

export function IconPicker({ current, onSelect, onClose }: IconPickerProps) {
    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-[#0d0d0d] border border-white/10 rounded-2xl p-6 w-full max-w-sm" onClick={e => e.stopPropagation()}>
      
        <PageHeader title="Icon Picker" eyebrow="Select an icon for your team" />

        <div className="grid grid-cols-5 gap-3">
          {icons.map(i => (
            <div key={i} onClick={() => { onSelect(i); onClose(); }}
              style={ { color: "#8B8FE8" } } className={`h-14 rounded-xl flex items-center justify-center cursor-pointer transition-all hover:bg-white/8 ${current === i ? "bg-white/8 border border-white/20" : "border border-white/5"}`}>
              <span className="text-3xl">{i}</span>
            </div>
          ))}
        </div>

        <button onClick={onClose}
          className="w-full mt-6 py-3 rounded-xl border border-white/10 text-white/40 text-sm hover:border-white/20 hover:text-white/60 transition-colors">
          Cancel
        </button>

      </div>
    </div>
    );
}