import { Link } from "@inertiajs/react";
import { Trash2 } from "lucide-react";

interface RecycleBinProps {
    path: string;
}

export const RecycleBin = ({ path }: RecycleBinProps) => {
    return (
        <Link
            href={`/${path}/trash`}
            className="mr-2 text-white hover:text-white bg-red-500 px-4 py-2 rounded flex items-center"
        >
            <Trash2 className="mr-2 h-4 w-4" />
            Recycle Bin
        </Link>
    )
}