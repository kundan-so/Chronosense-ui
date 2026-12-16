import Link from "next/link"

import { Button } from "@/components/ui/button"

type Props = Omit<React.ComponentProps<typeof Button>, "render" | "nativeButton"> & { href: string }

export function LinkButton({ href, ...props }: Props) {
  return <Button nativeButton={false} render={<Link href={href} />} {...props} />
}
