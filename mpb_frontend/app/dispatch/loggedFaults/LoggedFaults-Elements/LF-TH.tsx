import { ReactNode } from "react"

interface prop {
    children?: ReactNode
}

export default function LFtableHeader({ children }: prop) {
    return (
        <th className=" bg-gray-400 text-black text-center">
            {children}
        </th>
    )
}
export function HeadingTD({ children }: prop) {
    return (
        <td className=" bg-gray-400 text-white/80 text-center ">
            {children}
        </td>
    )
}