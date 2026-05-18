
'use client'
import { useDispatch, useSelector } from "react-redux";
import { addCategory } from "../../../features/filter/candidateFilterSlice";

const Categories = () => {
    const { category } = useSelector((state: any) => state.candidate) || {};
    const { category: getCategory } =
        useSelector((state: any) => state.candidateFilter) || {};

    const dispatch = useDispatch();

    // category handler
    const categoryHandler = (e: React.ChangeEvent<HTMLSelectElement>) => {
        dispatch(addCategory(e.target.value));
    };

    return (
        <>
            <select
                onChange={categoryHandler}
                value={getCategory}
                className="form-select"
            >
                <option value="">Choose a category</option>
                {category?.map((item: any) => (
                    <option key={item.id} value={item.value}>
                        {item.name}
                    </option>
                ))}
            </select>
            <span className="icon flaticon-briefcase"></span>
        </>
    );
};

export default Categories;
