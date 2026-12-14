import { CoverPair } from "./cover-pair";
import { ChevronDown, ArrowUp, Plus } from "honestui/icons";
import { OpenAI } from "honestui/logos";
import s from "./chat.module.css";

export function ChatPreview() {
  return (
    <div className={s.preview}>
      <div className={s.box}>
        <div className={s.paper}>
          <div className={s.previewCovers}><CoverPair /></div>
          <div className={s.line}>Which cover reads better at thumbnail size?</div>
        </div>
        <div className={s.tools}>
          <span className={s.attach}><Plus size={21} /></span>
          <span className={s.model}><OpenAI size={17} />GPT-5.4<ChevronDown size={14} /></span>
          <span className={s.send}><ArrowUp size={21} /></span>
        </div>
      </div>
    </div>
  );
}
