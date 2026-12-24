/**
 * @see https://base-ui.com/react/components/button
 * @see https://cva.style/docs/getting-started/variants
 */
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const buttonVariants = cva(
  "ui-button select-none [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "ui-button-primary",
        secondary: "ui-button-secondary aria-expanded:bg-hover",
        selected: "ui-button-quiet ui-selected",
        quiet:
          "ui-button-quiet aria-expanded:bg-hover aria-expanded:text-foreground",
      },
      size: {
        default: "",
        icon: "ui-button-icon",
        "icon-small": "size-6 rounded-md p-0 pointer-coarse:size-touch",
      },
    },
    defaultVariants: { variant: "secondary", size: "default" },
  },
);

/** Renders a button in the style shared by all products. */
export function Button({
  className,
  variant,
  size,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
