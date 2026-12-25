import type { ReactNode } from "react";

/** Page with one short form next to a block of color */
const FormPage = ({
  title,
  text,
  color,
  children,
}: {
  title: string;
  text: string;
  color: string;
  children: ReactNode;
}) => (
  <div className="wrap pt-3">
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-16">
      <div className={`rounded-[22px] px-6 py-8 sm:p-10 md:min-h-[460px] ${color}`}>
        <h1 className="text-3xl leading-tight sm:text-5xl">{title}</h1>
        <p className="mt-2 max-w-sm sm:mt-4 sm:text-lg">{text}</p>
      </div>
      <div className="w-full max-w-md md:py-10">{children}</div>
    </div>
  </div>
);

export default FormPage;
