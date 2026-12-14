import { useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";
import { Drawer, Menu, Popover } from "@base-ui/react";
import { Check, ChevronDown, ChevronLeft, Paperclip, Plus, Search, X } from "honestui/icons";
import { fileCount, type Reasoning } from "@/lib/chat/shared";
import { imageTypes, documentTypes, videoTypes } from "./media";
import { Illustration } from "./chat-art";
import { filterModels, modelEffort, providerName, type ChatModel } from "./model-options";
import s from "./chat.module.css";

export type { ChatModel };

type Portal = { finalFocus?: RefObject<HTMLTextAreaElement | null>; container?: RefObject<HTMLDialogElement | null> };
const smallScreen = () => matchMedia("(max-width: 580px)");
function subscribe(resize: () => void) {
  const query = smallScreen();
  query.addEventListener("change", resize);
  return () => query.removeEventListener("change", resize);
}

function Picker({ container, finalFocus, title, label, trigger, kind, disabled, children }: Portal & {
  title: string;
  label: string;
  trigger: ReactNode;
  kind: "attach" | "effort";
  disabled?: boolean;
  children: (sheet: boolean) => ReactNode;
}) {
  const sheet = useSyncExternalStore(subscribe, () => smallScreen().matches, () => false);
  const button = {
    className: kind === "attach" ? s.attach : s.effort,
    "aria-label": label,
    disabled,
    children: trigger,
  };
  if (sheet) {
    return (
      <Drawer.Root swipeDirection="down">
        <Drawer.Trigger {...button} />
        <Drawer.Portal container={container}>
          <Drawer.Backdrop className={s.scrim} />
          <Drawer.Viewport className={s.viewport}>
            <Drawer.Popup className={s.sheet} data-lenis-prevent="">
              <div className={s.grip} />
              <div className={s.sheetTitle}>
                <Drawer.Title>{title}</Drawer.Title>
                <Drawer.Close aria-label="Close"><X size={18} /></Drawer.Close>
              </div>
              <Drawer.Content>{children(true)}</Drawer.Content>
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.Portal>
      </Drawer.Root>
    );
  }
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger {...button} />
      <Menu.Portal container={container}>
        <Menu.Positioner className={s.positioner} sideOffset={8} side="top" align={kind === "attach" ? "start" : "end"} collisionPadding={12}>
          <Menu.Popup finalFocus={finalFocus} className={`${s.popup} ${kind === "effort" ? s.effortPopup : ""}`} data-lenis-prevent="">
            <div className={s.legend}>{title}</div>
            {children(false)}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

export function AttachMenu({ count, disabled, onFiles, container }: Portal & {
  count: number;
  disabled: boolean;
  onFiles: (files: File[]) => void;
}) {
  const picker = useRef<HTMLInputElement>(null);
  const full = count >= fileCount;
  function browse(accept: string) {
    if (!picker.current) return;
    picker.current.setAttribute("accept", accept);
    picker.current.click();
  }
  return (
    <>
      <input ref={picker} hidden multiple type="file" aria-label="Choose attachments"
        onChange={e => { onFiles(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
      <Picker container={container} kind="attach" label={count ? `Attach · ${count}/${fileCount} files` : "Attach"}
        title="Attach files" trigger={<>
          {count ? <><Paperclip size={17} /><b aria-hidden="true">{count}/{fileCount}</b></> : <Plus size={21} />}
          <span aria-hidden="true">{full ? "Four files attached" : "Attach files"}</span></>} disabled={disabled || full}>
        {sheet => {
          const Item = sheet ? Drawer.Close : Menu.Item;
          return (
            <>
              <Item className={s.option} onClick={() => browse(imageTypes)}>
                <Illustration kind="photos" />
                <span>Photos<small>JPG, PNG, WebP · 12 MB each</small></span>
              </Item>
              <Item className={s.option} onClick={() => browse(videoTypes)}>
                <Illustration kind="video" />
                <span>Videos<small>MP4, MOV, WebM · 1 min, 30 MB</small></span>
              </Item>
              <Item className={s.option} onClick={() => browse(documentTypes)}>
                <Illustration kind="text" />
                <span>Documents<small>TXT, MD, CSV, JSON · 24 KB each</small></span>
              </Item>
              <p className={s.menuHint}>
                {count ? `${count} of ${fileCount} files attached` : "Up to four files per message"}
                <span className={s.slots} aria-hidden="true">
                  {Array.from({ length: fileCount }, (_, i) => <i key={i} data-filled={i < count} />)}
                </span>
              </p>
            </>
          );
        }}
      </Picker>
    </>
  );
}

function Choices<T extends string>({ items, value, onChange, sheet, label, children }: {
  items: T[];
  value: T;
  onChange: (next: T) => void;
  sheet: boolean;
  label: string;
  children: (key: T) => ReactNode;
}) {
  const group = { "aria-label": label };
  const item = { className: s.option };
  if (sheet) {
    return (
      <div role="group" {...group}>
        {items.map(key => (
          <Drawer.Close key={key} {...item} aria-pressed={value === key} onClick={() => onChange(key)}>
            {children(key)}
            {value === key && <Check className={s.tick} size={17} />}
          </Drawer.Close>
        ))}
      </div>
    );
  }
  return (
    <Menu.RadioGroup {...group} value={value} onValueChange={onChange}>
      {items.map(key => (
        <Menu.RadioItem key={key} {...item} value={key} closeOnClick>
          {children(key)}
          <Menu.RadioItemIndicator className={s.tick}><Check size={16} /></Menu.RadioItemIndicator>
        </Menu.RadioItem>
      ))}
    </Menu.RadioGroup>
  );
}

export function useModelSettings<T extends ChatModel>(options: readonly T[], initialModel?: string,
  onModelChange?: (id: string) => void, onReasoningChange?: (level: Reasoning) => void) {
  const [selected, setSelected] = useState(initialModel);
  const [levels, setLevels] = useState(new Map<string, Reasoning>());
  const current = options.find(item => item.id === selected) ?? options[0];
  function effortFor(model: ChatModel): Reasoning | undefined {
    return modelEffort(model, levels.get(model.id));
  }
  const reasoning = current && effortFor(current);

  function select(id: string, level?: Reasoning) {
    const next = options.find(option => option.id === id);
    if (!next) return;
    if (id !== current?.id) {
      setSelected(id);
      onModelChange?.(id);
    }
    if (level && next.reasoning?.includes(level) && level !== effortFor(next)) {
      setLevels(previous => new Map(previous).set(id, level));
      onReasoningChange?.(level);
    }
  }
  function setReasoning(level: Reasoning) {
    if (current) select(current.id, level);
  }
  return { options, current, reasoning, effortFor, select, setReasoning };
}

type Settings = ReturnType<typeof useModelSettings>;
type MenuProps = Portal & { settings: Settings };

function ModelRow({ item, settings, pick, showIcon, firstMatch, editing, setEditing }: {
  item: ChatModel;
  settings: Settings;
  pick: (item: ChatModel, level?: Reasoning) => void;
  showIcon: boolean;
  firstMatch: boolean;
  editing: boolean;
  setEditing: (open: boolean) => void;
}) {
  const labelId = useId();
  const level = settings.effortFor(item);
  const active = item.id === settings.current.id;
  const row = useRef<HTMLDivElement>(null);
  const effortButton = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (editing) row.current?.querySelector<HTMLButtonElement>("[aria-pressed=true]")?.focus();
  }, [editing]);

  function back() {
    setEditing(false);
    requestAnimationFrame(() => effortButton.current?.focus({ preventScroll: true }));
  }

  if (editing && item.reasoning) return (
    <div className={s.quickLevels} ref={row} role="group" aria-label={`Reasoning for ${item.name}`}
      onKeyDown={e => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          back();
        }
        if (["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"].includes(e.key)) {
          e.stopPropagation();
          e.preventDefault();
          const choices = Array.from(e.currentTarget.querySelectorAll("button[aria-pressed]"));
          const delta = ["ArrowRight", "ArrowDown"].includes(e.key) ? 1 : -1;
          const index = choices.indexOf(e.target as HTMLButtonElement);
          (choices[(index + delta + choices.length) % choices.length] as HTMLButtonElement).focus();
        }
      }}>
      <button type="button" data-model="" onClick={back} aria-label={`Back to models · ${item.name}`}><ChevronLeft size={16} />{item.name}</button>
      <div>
        {item.reasoning.map(value => (
          <button key={value} type="button" aria-pressed={level === value} onClick={() => pick(item, value)}>
            <Meter level={value} />{effortNames[value]}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className={s.modelRow} data-selected={active}>
      <button data-model="" type="button" className={s.option} aria-pressed={active} onClick={() => pick(item)}>
        {showIcon && item.icon}
        <span id={labelId}>{item.name}{item.description && <small>{item.description}</small>}</span>
        {active && <Check className={s.tick} size={16} />}
        {firstMatch && <kbd aria-hidden="true">↵</kbd>}
      </button>
      {level && item.reasoning && item.reasoning.length > 1 && (
        <button type="button" className={s.quickEffort} ref={effortButton}
          aria-label={`Set reasoning, ${effortNames[level]}`} aria-describedby={labelId}
          onClick={() => setEditing(true)}>
          <Meter level={level} /><span>{effortNames[level]}</span><ChevronDown size={13} />
        </button>
      )}
    </div>
  );
}

function Catalog({ settings, close, search }: {
  settings: Settings;
  close: () => void;
  search: RefObject<HTMLInputElement | null>;
}) {
  const { options, current, select } = settings;
  const providers = Array.from(new Set(options.map(providerName)));
  const [selectedProvider, setProvider] = useState(providerName(current));
  const provider = providers.includes(selectedProvider) ? selectedProvider : providerName(current);
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string>();
  const list = useRef<HTMLDivElement>(null);
  const term = query.trim().toLowerCase();
  const results = filterModels(options, provider, term);

  function pick(item: ChatModel, level?: Reasoning) {
    select(item.id, level);
    close();
  }

  return (
    <div className={s.catalog} data-descriptions={options.some(item => item.description)} onKeyDown={event => {
      if (event.nativeEvent.isComposing) return;
      const target = event.target as HTMLElement;
      if (target.closest("[data-providers]") && ["ArrowLeft", "ArrowRight"].includes(event.key)) {
        event.preventDefault();
        const step = event.key === "ArrowRight" ? 1 : -1;
        const tabs = Array.from(target.parentElement!.querySelectorAll("button"));
        const next = tabs[(tabs.indexOf(target as HTMLButtonElement) + step + tabs.length) % tabs.length];
        next.focus();
        next.click();
        return;
      }
      if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
      const rows = Array.from(list.current?.querySelectorAll<HTMLButtonElement>("button[data-model]") ?? []);
      if (!rows.length) return;
      event.preventDefault();
      const at = rows.indexOf(event.target as HTMLButtonElement);
      const forward = event.key === "ArrowDown";
      rows[at < 0 ? (forward ? 0 : rows.length - 1) : (at + (forward ? 1 : -1) + rows.length) % rows.length].focus();
    }}>
      {options.length > 4 && (
        <div className={s.findModel}>
          <Search size={17} aria-hidden="true" />
          <input ref={search} aria-label="Search models" value={query} placeholder="Search models…"
            autoComplete="off" spellCheck={false} onFocus={() => setEditingId(undefined)} onChange={e => setQuery(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                e.preventDefault();
                if (term && results[0]) pick(results[0]);
              }
            }} />
          {query && <button type="button" aria-label="Clear search" onClick={() => {
            setQuery("");
            search.current?.focus();
          }}><X size={15} /></button>}
        </div>
      )}
      {!term && providers.length > 1 && (
        <div className={s.providers} data-providers={providers.every(name => name.length <= 9) ? providers.length : "many"} role="group" aria-label="Providers">
          {providers.map(name => (
            <button type="button" key={name} aria-pressed={name === provider} onClick={() => { setEditingId(undefined); setProvider(name); }}>
              {options.find(item => providerName(item) === name)?.icon}
              <span>{name}</span>
            </button>
          ))}
        </div>
      )}
      <div ref={list} className={s.results} key={term ? "search" : provider} role="group" aria-label="Models">
        {results.map((item, index) => (
          <ModelRow key={item.id} item={item} settings={settings} pick={pick}
            editing={editingId === item.id} setEditing={open => setEditingId(open ? item.id : undefined)}
            showIcon={!!term || providers.length === 1} firstMatch={!!term && index === 0} />
        ))}
        {!results.length && <p role="status">No matches. Try a model or provider name.</p>}
      </div>
    </div>
  );
}

export function ModelMenu({ settings, container, finalFocus }: MenuProps) {
  const sheet = useSyncExternalStore(subscribe, () => smallScreen().matches, () => false);
  const [open, setOpen] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const { options, current } = settings;
  const modelLabel = useRef<HTMLSpanElement>(null);
  const previousLabel = useRef<{ id: string; width: number } | null>(null);
  useLayoutEffect(() => {
    const label = modelLabel.current;
    if (!label || !current?.id) return;
    const previous = previousLabel.current;
    const width = label.offsetWidth;
    previousLabel.current = { id: current.id, width };
    if (!previous || previous.id === current.id || !previous.width || !width ||
      matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animation = label.animate([{ width: previous.width + "px" }, { width: width + "px" }],
      { duration: 260, easing: "cubic-bezier(.2,.9,.25,1)" });
    return () => animation.cancel();
  }, [current?.id, sheet]);
  if (options.length < 2) return null;
  const button = {
    className: s.model,
    "aria-label": `Choose model, ${current.name}`,
    children: <>
      <span ref={modelLabel} key={current.id} className={s.modelName}>
        {current.icon}
        <span className={current.shortName ? s.fullName : undefined}>{current.name}</span>
        {current.shortName && <span className={s.shortName}>{current.shortName}</span>}
      </span>
      <ChevronDown size={14} />
    </>,
  };
  const catalog = <Catalog search={search} settings={settings} close={() => setOpen(false)} />;
  if (sheet) return (
    <Drawer.Root swipeDirection="down" open={open} onOpenChange={setOpen}>
      <Drawer.Trigger {...button} />
      <Drawer.Portal container={container}>
        <Drawer.Backdrop className={s.scrim} />
        <Drawer.Viewport className={s.viewport}>
          <Drawer.Popup className={s.sheet} data-lenis-prevent="">
            <div className={s.grip} />
            <div className={s.sheetTitle}>
              <Drawer.Title>Choose model</Drawer.Title>
              <Drawer.Close aria-label="Close"><X size={18} /></Drawer.Close>
            </div>
            <Drawer.Content>{catalog}</Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger {...button} />
      <Popover.Portal container={container}>
        <Popover.Positioner className={s.positioner} sideOffset={8} side="top" align="end" collisionPadding={12}>
          <Popover.Popup initialFocus={options.length > 4 ? search : undefined} className={`${s.popup} ${s.modelPopup}`} finalFocus={finalFocus} data-lenis-prevent="">
            <Popover.Title className={s.visuallyHidden}>Choose model</Popover.Title>
            {catalog}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

const effortHelp = {
  low: "Quick answers",
  medium: "Everyday tasks",
  high: "Multi-step problems",
  xhigh: "In-depth analysis",
};

const effortNames = { low: "Low", medium: "Medium", high: "High", xhigh: "Extra high" };

export function Meter({ level }: { level: Reasoning }) {
  const filled = Object.keys(effortNames).indexOf(level);
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
      {[5, 8, 11, 14].map((height, i) => (
        <rect key={height} x={1 + i * 4.3} y={16 - height} width="3" height={height} rx="1.25"
          opacity={i <= filled ? 1 : .22} />
      ))}
    </svg>
  );
}

export function ReasoningMenu({ settings, container, finalFocus }: MenuProps) {
  const { current, reasoning, setReasoning } = settings;
  if (!reasoning || !current?.reasoning || current.reasoning.length < 2) return null;
  const levels = current.reasoning;
  return (
    <Picker kind="effort" title="Reasoning effort" container={container} finalFocus={finalFocus}
      label={`Reasoning effort, ${effortNames[reasoning]}`}
      trigger={<><Meter key={reasoning} level={reasoning} /><span>{effortNames[reasoning]}</span><ChevronDown size={14} /></>}>
      {sheet => (
        <Choices sheet={sheet} label="Reasoning effort" items={[...levels]} value={reasoning} onChange={setReasoning}>
          {level => <><Meter level={level} /><span>{effortNames[level]}<small aria-hidden="true">{effortHelp[level]}</small></span></>}
        </Choices>
      )}
    </Picker>
  );
}
