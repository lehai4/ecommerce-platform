import ProductImage from "./ProductImage";

/** Title of a list of products, on a block of color */
export default function PageTitle({
  title,
  text,
  color,
  picture,
}: {
  title: string;
  text?: string | null;
  color: string;
  picture?: string | null;
}) {
  return (
    <div className={`mt-2 flex min-h-32 items-center overflow-hidden rounded-[22px] sm:min-h-44 ${color}`}>
      <div className="min-w-0 flex-1 px-5 py-6 sm:px-9">
        <h1 className="text-3xl leading-tight break-words sm:text-5xl">{title}</h1>
        {text && <p className="mt-1.5 max-w-prose sm:text-lg">{text}</p>}
      </div>
      {picture && (
        <div className="mr-4 size-24 shrink-0 overflow-hidden rounded-full sm:mr-9 sm:size-36">
          <ProductImage url={picture} alt="" sizes="144px" eager />
        </div>
      )}
    </div>
  );
}
