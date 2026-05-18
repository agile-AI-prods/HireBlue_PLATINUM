

'use client'

import { useDispatch, useSelector } from "react-redux";
import { addTag } from "../../../features/filter/filterSlice";

const Tag = () => {
    const { tags } = useSelector((state: any) => state.job) || {};
    const { jobList } = useSelector((state: any) => state.filter) || {};
    const dispatch = useDispatch();

    // tag handler
    const tagHandler = (value: string) => {
        dispatch(addTag(value));
    };

    return (
        <ul className="flex flex-wrap gap-2">
            {tags?.map((item: any) => (
                <li
                    className={`px-3 py-1 rounded-full text-sm font-medium cursor-pointer transition-colors ${item.value === jobList.tag
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                        }`}
                    onClick={() => tagHandler(item.value)}
                    key={item.id}
                >
                    {item.name}
                </li>
            ))}
        </ul>
    );
};

export default Tag;
