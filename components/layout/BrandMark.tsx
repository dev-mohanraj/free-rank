// Same geometry as app/icon.svg for the generated PNG metadata images.
export function BrandMark({ size }: { size: number }) {
  return <svg width={size} height={size} viewBox="0 0 96 96">
    <rect width="96" height="96" rx="23" fill="#6940C2"/>
    <path fill="#FFFFFF" d="M20 76V29Q20 19 30 19H79L70 34H36V43H57L49 57H36V76Z"/>
    <path fill="#DCCFFF" d="M45 65H57V76H45ZM64 46L76 36V76H64Z"/>
  </svg>;
}
