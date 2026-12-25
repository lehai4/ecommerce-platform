import type { ComponentProps, ReactNode } from "react";

type Extra = { label: string; name: string; error?: string; hint?: string };

export const input =
  "w-full rounded-xl border border-[#8d857c] bg-white px-4 text-base placeholder:text-muted aria-invalid:border-low aria-invalid:ring-1 aria-invalid:ring-low";

/** Label, hint and error around a form control */
const Wrapper = ({ label, name, error, hint, children }: Extra & { children: ReactNode }) => (
  <div>
    <label htmlFor={name} className="mb-1.5 block font-medium">
      {label}
    </label>
    {children}
    {(error || hint) && (
      <p id={`${name}-note`} className={`mt-1.5 text-sm ${error ? "font-medium text-low" : "text-muted"}`}>
        {error || hint}
      </p>
    )}
  </div>
);

const common = ({ name, error, hint }: Omit<Extra, "label">) => ({
  id: name,
  name,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error || hint ? `${name}-note` : undefined,
});

export const Field = ({ label, name, error, hint, ...props }: Extra & ComponentProps<"input">) => (
  <Wrapper {...{ label, name, error, hint }}>
    <input {...props} {...common({ name, error, hint })} className={`${input} h-12`} />
  </Wrapper>
);

export const TextArea = ({ label, name, error, hint, ...props }: Extra & ComponentProps<"textarea">) => (
  <Wrapper {...{ label, name, error, hint }}>
    <textarea rows={3} {...props} {...common({ name, error, hint })} className={`${input} py-3`} />
  </Wrapper>
);

export const Select = ({ label, name, error, hint, ...props }: Extra & ComponentProps<"select">) => (
  <Wrapper {...{ label, name, error, hint }}>
    <select {...props} {...common({ name, error, hint })} className={`${input} h-12`} />
  </Wrapper>
);
