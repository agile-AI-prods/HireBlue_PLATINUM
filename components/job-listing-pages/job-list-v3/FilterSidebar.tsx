import Categories from "../components/Categories";
import DatePosted from "../components/DatePosted";
import DestinationRangeSlider from "../components/DestinationRangeSlider";
import ExperienceLevel from "../components/ExperienceLevel";
import JobType from "../components/JobType";
import LocationBox from "../components/LocationBox";
import SalaryRangeSlider from "../components/SalaryRangeSlider";
import SearchBox from "../components/SearchBox";
import Tag from "../components/Tag";

const FilterSidebar = () => {
  return (
    <div className="inner-column">
      {/* <div className="filters-outer bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm p-6"> */}
      <button
        type="button"
        className="btn-close text-reset close-filters show-1023 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
        data-bs-dismiss="offcanvas"
        aria-label="Close"
      ></button>
      {/* End .close filter */}

      <div className="filter-block mb-6">
        <h4 className="text-gray-900 dark:text-gray-100 text-base font-semibold mb-3">Search by Keywords</h4>
        <div className="form-group">
          <SearchBox />
        </div>
      </div>
      {/* <!-- Filter Block --> */}

      <div className="filter-block mb-6">
        <h4 className="text-gray-900 dark:text-gray-100 text-base font-semibold mb-3">Location</h4>
        <div className="form-group mb-3">
          <LocationBox />
        </div>

        <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">Radius around selected destination</p>
        <DestinationRangeSlider />
      </div>
      {/* <!-- Filter Block --> */}

      <div className="filter-block mb-6">
        <h4 className="text-gray-900 dark:text-gray-100 text-base font-semibold mb-3">Category</h4>
        <div className="form-group">
          <Categories />
        </div>
      </div>
      {/* <!-- Filter Block --> */}

      <div className="switchbox-outer mb-6">
        <h4 className="text-gray-900 dark:text-gray-100 text-base font-semibold mb-3">Job type</h4>
        <JobType />
      </div>
      {/* <!-- Switchbox Outer --> */}

      <div className="checkbox-outer mb-6">
        <h4 className="text-gray-900 dark:text-gray-100 text-base font-semibold mb-3">Date Posted</h4>
        <DatePosted />
      </div>
      {/* <!-- Checkboxes Ouer --> */}

      <div className="checkbox-outer mb-6">
        <h4 className="text-gray-900 dark:text-gray-100 text-base font-semibold mb-3">Experience Level</h4>
        <ExperienceLevel />
      </div>
      {/* <!-- Checkboxes Ouer --> */}

      <div className="filter-block mb-6">
        <h4 className="text-gray-900 dark:text-gray-100 text-base font-semibold mb-3">Salary</h4>
        <SalaryRangeSlider />
      </div>
      {/* <!-- Filter Block --> */}

      <div className="filter-block mb-6">
        <h4 className="text-gray-900 dark:text-gray-100 text-base font-semibold mb-3">Tags</h4>
        <Tag />
      </div>
      {/* <!-- Filter Block --> */}
      {/* </div> */}
      {/* Filter Outer */}
    </div>
  );
};

export default FilterSidebar;
