
'use client'
import { useDispatch, useSelector } from "react-redux";
import { addCategory } from "../../../features/filter/employerFilterSlice";

const Categories = () => {
    const { category } = useSelector((state: any) => state.employer) || {};
    const { category: getCategory } = useSelector(
        (state: any) => state.employerFilter
    );
    const dispatch = useDispatch();

    const categoryHandler = (e: React.ChangeEvent<HTMLSelectElement>) => {
        dispatch(addCategory(e.target.value));
    };
    return (
        <>
            <select
                className="form-select"
                onChange={categoryHandler}
                value={getCategory}
            >
                <option value="">Choose a category</option>
                {category?.map((item: any) => (
                    <option value={item.value} key={item.id}>
                        {item.name}
                    </option>
                ))}
            </select>
            <span className="icon flaticon-briefcase"></span>
        </>
    );
};

export default Categories;
