'use client';
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { animate, motionValue, useReducedMotion, type MotionValue, type Transition } from 'framer-motion';
type JellyItem = string | { value: string; label: ReactNode; icon?: ReactNode; disabled?: boolean };
const DEFAULT_ITEMS: JellyItem[] = ['Off', 'Low', 'Medium', 'High', 'Max'];
const SIZES = { sm: [28, 12, 12], md: [36, 13, 16], lg: [44, 14, 20] } as const;
function jellySpring(stiffnessValue: number, mass: number, bounce: number): Transition {
    return {
        type: 'spring',
        stiffness: stiffnessValue,
        damping: 2 * Math.sqrt(stiffnessValue * mass) * (1 - bounce),
        mass,
    };
}
interface ChipValues {
    x: MotionValue<number>;
    sx: MotionValue<number>;
    sy: MotionValue<number>;
}
type ChipProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'ref'> & {
    mv: ChipValues;
    registerRef?: (element: HTMLButtonElement | null) => void;
};
function Chip({ mv, registerRef, ...props }: ChipProps) {
    const ref = useRef<HTMLButtonElement | null>(null);
    useEffect(() => {
        const element = ref.current;
        registerRef?.(element);
        const update = () => {
            const target = ref.current;
            if (target)
                target.style.transform = `translateX(${mv.x.get()}px) scale(${mv.sx.get()}, ${mv.sy.get()})`;
        };
        update();
        const unsubscribers = [
            mv.x.on('change', update),
            mv.sx.on('change', update),
            mv.sy.on('change', update),
        ];
        return () => {
            unsubscribers.forEach((unsubscribe) => unsubscribe());
            registerRef?.(null);
        };
    }, [mv, registerRef]);
    return (<button ref={ref} {...props}/>);
}
interface JellyRadioProps {
    items?: JellyItem[];
    value?: string;
    defaultValue?: string;
    onChange?: (value: string, index: number) => void;
    chipColor?: string;
    activeColor?: string;
    textColor?: string;
    activeTextColor?: string;
    size?: 'sm' | 'md' | 'lg';
    gap?: number;
    radius?: number;
    swell?: number;
    barge?: number;
    shrink?: number;
    jelly?: number;
    bounce?: number;
    stagger?: number;
    stiffness?: number;
    disabled?: boolean;
    ariaLabel?: string;
    className?: string;
}
export default function JellyRadio({
    items = DEFAULT_ITEMS,
    value,
    defaultValue,
    onChange,
    chipColor = '#27272a',
    activeColor = '#f5f5f5',
    textColor = '#f5f5f5',
    activeTextColor = '#18181b',
    size = 'md',
    gap = 8,
    radius = 18,
    swell = 0.2,
    barge = 6,
    shrink = 0.05,
    jelly = 1,
    bounce = 0.25,
    stagger = 22,
    stiffness = 580,
    disabled = false,
    ariaLabel = 'Options',
    className = '',
}: JellyRadioProps) {
    const list = items.map((item) => typeof item === 'string' ? { value: item, label: item as ReactNode } : item);
    const [inner, setInner] = useState(() => defaultValue ?? list[0]?.value);
    const current = value ?? inner;
    const at = Math.max(0, list.findIndex((item) => item.value === current));
    const reduce = useReducedMotion();
    const groupRef = useRef<HTMLDivElement | null>(null);
    const chipRefs = useRef<Array<HTMLButtonElement | null>>([]);
    const widths = useRef<number[]>([]);
    const motionValues = useRef<ChipValues[]>([]);
    const applied = useRef(at);
    const config = useRef({ swell, barge, shrink, jelly, bounce, stagger, stiffness, reduce: false, count: list.length });
    config.current = { swell, barge, shrink, jelly, bounce, stagger, stiffness, reduce: reduce === true, count: list.length };
    const [height, fontSize, paddingX] = SIZES[size] ?? SIZES.md;
    const itemsKey = list.map((item) => item.value).join('|');
    const valueFor = (index: number): ChipValues => {
        let mv = motionValues.current[index];
        if (!mv) {
            mv = { x: motionValue(0), sx: motionValue(1), sy: motionValue(1) };
            motionValues.current[index] = mv;
        }
        return mv;
    };
    const apply = (selected: number, instant: boolean) => {
        const configNow = config.current;
        const group = groupRef.current;
        const rtl = group ? getComputedStyle(group).direction === 'rtl' : false;
        const push = ((widths.current[selected] ?? 0) * configNow.swell) / 2 + configNow.barge;
        for (let index = 0; index < configNow.count; index++) {
            const mv = valueFor(index);
            const chosen = index === selected;
            const far = Math.abs(index - selected);
            const direction = Math.sign(index - selected) * (rtl ? -1 : 1);
            const x = direction * push;
            const scale = chosen ? 1 + configNow.swell : 1 - configNow.shrink;
            if (instant || configNow.reduce) {
                mv.x.jump(x);
                mv.sx.jump(scale);
                mv.sy.jump(scale);
                continue;
            }
            const k = configNow.stiffness * (1 - 0.12 * Math.min(far, 3));
            const inFlight = mv.x.isAnimating() || mv.sx.isAnimating() || mv.sy.isAnimating();
            const delay = inFlight ? 0 : (far * configNow.stagger) / 1000;
            animate(mv.x, x, { ...jellySpring(k, 0.9, configNow.bounce), delay });
            const jellyFactor = configNow.jelly;
            animate(mv.sx, scale, {
                ...jellySpring(k * (1 + 0.24 * jellyFactor), 0.9 - 0.1 * jellyFactor, Math.min(0.85, configNow.bounce + 0.3 * jellyFactor)),
                delay,
            });
            animate(mv.sy, scale, {
                ...jellySpring(k * (1 - 0.14 * jellyFactor), 0.9 + 0.05 * jellyFactor, configNow.bounce),
                delay: delay + 0.05 * jellyFactor,
            });
        }
    };
    const measure = () => {
        const group = groupRef.current;
        if (!group)
            return;
        widths.current = chipRefs.current.map((element) => element?.offsetWidth ?? 0);
        const chipHeight = chipRefs.current[0]?.offsetHeight ?? 0;
        const maxWidth = Math.max(0, ...widths.current);
        group.style.setProperty('--jr-pad-x', `${Math.ceil((maxWidth * swell * 1.3) / 2 + barge) + 2}px`);
        group.style.setProperty('--jr-pad-y', `${Math.ceil((chipHeight * swell) / 2) + 2}px`);
    };
    useEffect(() => {
        const settle = () => {
            measure();
            apply(applied.current, true);
        };
        settle();
        const observer = new ResizeObserver(settle);
        if (groupRef.current)
            observer.observe(groupRef.current);
        void document.fonts?.ready.then(settle);
        return () => observer.disconnect();
    }, [itemsKey, size, gap, swell, barge, shrink]);
    useEffect(() => {
        if (applied.current === at)
            return;
        applied.current = at;
        apply(at, true);
    }, [at]);
    useEffect(() => () => {
        motionValues.current.forEach((mv) => {
            mv.x.destroy();
            mv.sx.destroy();
            mv.sy.destroy();
        });
    }, []);
    const commit = (index: number, instant: boolean) => {
        if (disabled || index === at || !list[index] || list[index].disabled)
            return;
        applied.current = index;
        apply(index, instant);
        if (value === undefined)
            setInner(list[index].value);
        onChange?.(list[index].value, index);
    };
    const stepFrom = (index: number, direction: number) => {
        const total = list.length;
        let next = index;
        for (let attempt = 0; attempt < total; attempt++) {
            next = (next + direction + total) % total;
            if (!list[next].disabled)
                return next;
        }
        return index;
    };
    const onKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
        let next: number | null = null;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown')
            next = stepFrom(index, 1);
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp')
            next = stepFrom(index, -1);
        else if (event.key === 'Home')
            next = stepFrom(-1, 1);
        else if (event.key === 'End')
            next = stepFrom(list.length, -1);
        else if (event.key === ' ' || event.key === 'Enter')
            next = index;
        if (next === null)
            return;
        event.preventDefault();
        commit(next, true);
        chipRefs.current[next]?.focus();
    };
    const style = {
        '--jr-chip': chipColor,
        '--jr-active': activeColor,
        '--jr-text': textColor,
        '--jr-active-text': activeTextColor,
        '--jr-gap': `${gap}px`,
        '--jr-radius': `${radius}px`,
        '--jr-h': `${height}px`,
        '--jr-font': `${fontSize}px`,
        '--jr-px': `${paddingX}px`,
    } as CSSProperties;
    return (<div ref={groupRef} role="radiogroup" aria-label={ariaLabel} data-disabled={disabled ? '' : undefined} className={`jelly-radio${className ? ` ${className}` : ''}`} style={style}>
      {list.map((item, index) => (<Chip key={item.value} mv={valueFor(index)} registerRef={(element) => { chipRefs.current[index] = element; }} type="button" role="radio" aria-checked={index === at} tabIndex={index === at ? 0 : -1} disabled={disabled || !!item.disabled} className="jelly-radio__chip" data-on={index === at ? 'true' : 'false'} onClick={(event) => commit(index, event.detail === 0)} onKeyDown={(event) => onKeyDown(event, index)}>
          <span className="jelly-radio__skin">
            {item.icon ? (<span className="jelly-radio__icon">{item.icon}</span>) : null}
            <span className="jelly-radio__label">{item.label}</span>
          </span>
        </Chip>))}
    </div>);
}
