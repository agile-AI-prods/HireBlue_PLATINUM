
'use client'

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addKeyword } from "../../../features/filter/filterSlice";

const SearchBox = () => {
    const { jobList } = useSelector((state: any) => state.filter);
    const [getKeyWord, setkeyWord] = useState(jobList.keyword);
    const dispath = useDispatch();

    // keyword handler
    const keywordHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
        dispath(addKeyword(e.target.value));
    };

    useEffect(() => {
        setkeyWord(jobList.keyword);
    }, [setkeyWord, jobList]);

    return (
        <div className="relative">
            <input
                type="text"
                name="listing-search"
                placeholder="Job title, keywords, or company"
                value={getKeyWord}
                onChange={keywordHandler}
                className="w-full px-4 py-3 pl-10 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
            />
            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 icon flaticon-search-3"></span>
        </div>
    );
};

export default SearchBox;

