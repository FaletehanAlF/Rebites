'use client';
import dynamic from 'next/dynamic';
import { useReducedMotion } from 'framer-motion';
import animationData from './lottie/contact-us.json';

// lottie-web membutuhkan DOM, jadi dimuat hanya di browser.
const Lottie = dynamic(() => import('lottie-react').then((mod) => mod.Lottie), {
  ssr: false,
});

export function ContactUsAnimation() {
  const reduceMotion = useReducedMotion();
  return (<div className="mx-auto mt-8 w-full max-w-[16rem]" aria-hidden="true">
      <Lottie
        src={animationData}
        autoplay={!reduceMotion}
        loop={!reduceMotion}
        speed={0.9}
        className="h-auto w-full"
      />
    </div>);
}
