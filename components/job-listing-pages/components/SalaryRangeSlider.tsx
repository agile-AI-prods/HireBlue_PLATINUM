"use client";

import { useEffect, useState } from "react";
import Slider from "rc-slider";

import { useDispatch, useSelector } from "react-redux";
import { addSalary } from "../../../features/filter/filterSlice";

const SalaryRangeSlider = () => {
  const { jobList } = useSelector((state: any) => state.filter);
  const [salary, setSalary] = useState({
    min: jobList.salary.min,
    max: jobList.salary.max,
  });

  const dispatch = useDispatch();

  const handleOnChange = (value: number[]) => {
    const updated = {
      min: value[0],
      max: value[1],
    };
    dispatch(addSalary(updated));
  };

  useEffect(() => {
    setSalary({
      min: jobList.salary.min,
      max: jobList.salary.max,
    });
  }, [setSalary, jobList]);

  return (
    <div className="range-slider-one salary-range">
      <div className="mb-4">
        <Slider
          min={0}
          range
          max={2000}
          value={[salary.min, salary.max]}
          onChange={(value) => handleOnChange(value as number[])}
          trackStyle={[{ backgroundColor: '#3b82f6', height: 6 }]}
          railStyle={{ backgroundColor: '#e5e7eb', height: 6 }}
          handleStyle={[
            {
              backgroundColor: '#3b82f6',
              border: '2px solid #ffffff',
              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
              width: 20,
              height: 20,
              marginTop: -7
            },
            {
              backgroundColor: '#3b82f6',
              border: '2px solid #ffffff',
              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
              width: 20,
              height: 20,
              marginTop: -7
            }
          ]}
        />
      </div>
      {/* <div className="input-outer"> */}
      {/* <div className="amount-outer"> */}
      <div className="flex items-center justify-between text-gray-700 dark:text-gray-300 text-sm font-medium">
        <div className="flex items-center space-x-1">
          {/* <span className="text-xs text-gray-500 dark:text-gray-400">Min:</span> */}
          <span className="min font-semibold">${salary.min.toLocaleString()}</span>
        </div>
        <div className="text-gray-400 dark:text-gray-500">-</div>
        <div className="flex items-center space-x-1">
          {/* <span className="text-xs text-gray-500 dark:text-gray-400">Max:</span> */}
          <span className="max font-semibold">${salary.max.toLocaleString()}</span>
        </div>
      </div>
      {/* </div> */}
      {/* </div> */}
    </div>
  );
};

export default SalaryRangeSlider;
