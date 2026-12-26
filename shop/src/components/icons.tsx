import type { ReactNode, SVGProps } from "react";

const icon = (children: ReactNode) =>
  function Icon(props: SVGProps<SVGSVGElement>) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        width={20}
        height={20}
        {...props}
      >
        {children}
      </svg>
    );
  };

export const SearchIcon = icon(
  <>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.8-3.8" />
  </>,
);
export const ArrowIcon = icon(<path d="M5 12h14m-6-6 6 6-6 6" />);
export const ChevronIcon = icon(<path d="m9 5 7 7-7 7" />);
export const CloseIcon = icon(<path d="M6 6l12 12M18 6 6 18" />);
export const FilterIcon = icon(<path d="M4 6h16M7 12h10m-7 6h4" />);
export const CheckIcon = icon(<path d="m5 12.5 4.5 4.5L19 7.5" />);
export const MinusIcon = icon(<path d="M6 12h12" />);
export const PlusIcon = icon(<path d="M6 12h12M12 6v12" />);
export const UserIcon = icon(
  <>
    <circle cx="12" cy="8" r="4" />
    <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
  </>,
);
export const BagIcon = icon(
  <>
    <path d="M5.5 8h13l1 12h-15z" />
    <path d="M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5" />
  </>,
);
export const TrashIcon = icon(<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.500M14 11v5.500" />);
export const ReceiptIcon = icon(
  <>
    <path d="M5.500 3.500h13v17l-3.250-2-3.250 2-3.250-2-3.250 2z" />
    <path d="M9 8.500h6M9 12.500h6" />
  </>,
);
export const StarIcon = icon(<path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1.100 5.900-5.300-2.900-5.300 2.900 1.100-5.900-4.300-4.100 5.900-.8z" />);
export const PinIcon = icon(
  <>
    <path d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21z" />
    <circle cx="12" cy="9.500" r="2.500" />
  </>,
);
export const LogoutIcon = icon(<path d="M14 4.500H5.500v15H14M10 12h10m-3.500-3.500L20 12l-3.500 3.500" />);
export const CashIcon = icon(
  <>
    <rect x="3" y="6.500" width="18" height="11" rx="2" />
    <circle cx="12" cy="12" r="2.500" />
  </>,
);
export const PhoneIcon = icon(
  <path d="M5 4h4l1.500 4.500-2.200 1.700a12 12 0 0 0 5.500 5.500l1.700-2.200L20 15v4a1.500 1.500 0 0 1-1.500 1.500C10.500 20.500 3.500 13.500 3.500 5.500A1.500 1.500 0 0 1 5 4z" />,
);
