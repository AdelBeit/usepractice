import type { ComponentPropsWithRef, CSSProperties, ElementType } from "react";

type Padding = "none" | "sm" | "md" | "lg";
type BoxOwnProps = { padding?: Padding };

export type BoxProps<C extends ElementType> = BoxOwnProps & { as?: C } & Omit<ComponentPropsWithRef<C>, keyof BoxOwnProps | "as">;

const PADDING: Record<Padding, string> = { none: "0", sm: "4px", md: "8px", lg: "16px" };

export function Box<C extends ElementType = "div">({ as, padding = "md", ...rest }: BoxProps<C>) {
   const Component: ElementType = as ?? "div";
   const { style } = rest as { style?: CSSProperties };
   return <Component {...rest} style={{ padding: PADDING[padding], ...style }} />;
}

function Badge({ label }: { label: string }) {
   return <span>{label}</span>;
}

function typeChecks() {
   void (<Box as="a" href="/home">Home</Box>);
   // @ts-expect-error a div has no href
   void (<Box href="/home">Home</Box>);
   void (<Box as="button" onClick={(event) => event.currentTarget.disabled}>Go</Box>);
   // @ts-expect-error not a padding size
   void (<Box padding="huge" />);
   void (<Box as={Badge} label="new" />);
   // @ts-expect-error Badge needs a label
   void (<Box as={Badge} />);
}
void typeChecks;
