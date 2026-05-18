

'use client'

import Link from "next/link";
import jobs from "../../../data/job-featured";
import JobMatchScore from "../../job-featured/JobMatchScore";
import { useDispatch, useSelector } from "react-redux";
import {
  addCategory,
  addDatePosted,
  addDestination,
  addKeyword,
  addLocation,
  addPerPage,
  addSalary,
  addSort,
  addTag,
  clearExperience,
  clearJobType,
} from "../../../features/filter/filterSlice";
import {
  clearDatePostToggle,
  clearExperienceToggle,
  clearJobTypeToggle,
} from "../../../features/job/jobSlice";
import Image from "next/image";

const FilterJobsBox = () => {
  const { jobList, jobSort } = useSelector((state: any) => state.filter);
  const {
    keyword,
    location,
    destination,
    category,
    jobType,
    datePosted,
    experience,
    salary,
    tag,
  } = jobList || {};

  const { sort, perPage } = jobSort;

  const dispatch = useDispatch();

  // keyword filter on title
  const keywordFilter = (item: any) =>
    keyword !== ""
      ? item.jobTitle.toLocaleLowerCase().includes(keyword.toLocaleLowerCase())
      : item;

  // location filter
  const locationFilter = (item: any) =>
    location !== ""
      ? item?.location
        ?.toLocaleLowerCase()
        .includes(location?.toLocaleLowerCase())
      : item;

  // location filter
  const destinationFilter = (item: any) =>
    item?.destination?.min >= destination?.min &&
    item?.destination?.max <= destination?.max;

  // category filter
  const categoryFilter = (item: any) =>
    category !== ""
      ? item?.category?.toLocaleLowerCase() === category?.toLocaleLowerCase()
      : item;

  // job-type filter
  const jobTypeFilter = (item: any) =>
    jobType?.length !== 0 && item?.jobType !== undefined
      ? jobType?.includes(
        item?.jobType[0]?.type.toLocaleLowerCase().split(" ").join("-")
      )
      : item;

  // date-posted filter
  const datePostedFilter = (item: any) =>
    datePosted !== "all" && datePosted !== ""
      ? item?.created_at
        ?.toLocaleLowerCase()
        .split(" ")
        .join("-")
        .includes(datePosted)
      : item;

  // experience level filter
  const experienceFilter = (item: any) =>
    experience?.length !== 0
      ? experience?.includes(
        item?.experience?.split(" ").join("-").toLocaleLowerCase()
      )
      : item;

  // salary filter
  const salaryFilter = (item: any) =>
    item?.totalSalary?.min >= salary?.min &&
    item?.totalSalary?.max <= salary?.max;

  // tag filter
  const tagFilter = (item: any) => (tag !== "" ? item?.tag === tag : item);

  // Enhanced sort filter with match score support
  const sortFilter = (a: any, b: any) => {
    if (sort === "match-score-desc") {
      // Sort by match score (highest first) - would need to fetch match scores
      return (b.matchScore || 0) - (a.matchScore || 0);
    } else if (sort === "match-score-asc") {
      return (a.matchScore || 0) - (b.matchScore || 0);
    } else if (sort === "salary-desc") {
      const aSalary = a.totalSalary?.max || 0;
      const bSalary = b.totalSalary?.max || 0;
      return bSalary - aSalary;
    } else if (sort === "salary-asc") {
      const aSalary = a.totalSalary?.min || 0;
      const bSalary = b.totalSalary?.min || 0;
      return aSalary - bSalary;
    } else if (sort === "relevance") {
      // Sort by relevance (combination of match score and recency)
      const aRelevance = (a.matchScore || 0) * 0.7 + (a.id || 0) * 0.3;
      const bRelevance = (b.matchScore || 0) * 0.7 + (b.id || 0) * 0.3;
      return bRelevance - aRelevance;
    } else if (sort === "des" || sort === "newest") {
      return a.id > b.id ? -1 : 1;
    } else {
      return a.id < b.id ? -1 : 1;
    }
  };

  let content = jobs
    ?.filter(keywordFilter)
    ?.filter(locationFilter)
    ?.filter(destinationFilter)
    ?.filter(categoryFilter)
    ?.filter(jobTypeFilter)
    ?.filter(datePostedFilter)
    ?.filter(experienceFilter)
    ?.filter(salaryFilter)
    ?.filter(tagFilter)
    ?.sort(sortFilter)
    .slice(perPage.start, perPage.end !== 0 ? perPage.end : 18)
    ?.map((item) => (
      <div className="job-block col-lg-6 col-md-12 col-sm-12" key={item.id}>
        <div className="inner-box dark:bg-gray-800 dark:text-white">
          <div className="content">
            <span className="company-logo">
              <Image width={50} height={49} src={item.logo} alt="item brand" />
            </span>

            {/* Match Score Badge */}
            <JobMatchScore jobId={item.id} />

            <h4 className="dark:text-white">
              <Link className="dark:text-white" href={`/jobs/${item.id}`}>{item.jobTitle}</Link>
            </h4>

            <ul className="job-info">
              <li>
                <span className="icon flaticon-briefcase"></span>
                {item.company}
              </li>
              {/* compnay info */}
              <li>
                <span className="icon flaticon-map-locator"></span>
                {item.location}
              </li>
              {/* location info */}
              <li>
                <span className="icon flaticon-clock-3"></span> {item.time}
              </li>
              {/* time info */}
              <li>
                <span className="icon flaticon-money"></span> {item.salary}
              </li>
              {/* salary info */}
            </ul>
            {/* End .job-info */}

            <ul className="job-other-info">
              {item?.jobType?.map((val, i) => (
                <li key={i} className={`${val.styleClass}`}>
                  {val.type}
                </li>
              ))}
            </ul>
            {/* End .job-other-info */}

            <button className="bookmark-btn">
              <span className="flaticon-bookmark"></span>
            </button>
          </div>
        </div>
      </div>
      // End all jobs
    ));

  // sort handler
  const sortHandler = (e: React.ChangeEvent<HTMLSelectElement>) => {
    dispatch(addSort(e.target.value));
  };

  // per page handler
  const perPageHandler = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const pageData = JSON.parse(e.target.value);
    dispatch(addPerPage(pageData));
  };

  // clear all filters
  const clearAll = () => {
    dispatch(addKeyword(""));
    dispatch(addLocation(""));
    dispatch(addDestination({ min: 0, max: 100 }));
    dispatch(addCategory(""));
    dispatch(clearJobType());
    dispatch(clearJobTypeToggle());
    dispatch(addDatePosted(""));
    dispatch(clearDatePostToggle());
    dispatch(clearExperience());
    dispatch(clearExperienceToggle());
    dispatch(addSalary({ min: 0, max: 20000 }));
    dispatch(addTag(""));
    dispatch(addSort(""));
    dispatch(addPerPage({ start: 0, end: 0 }));
  };

  return (
    <>
      <div className="ls-switcher">
        <div className="show-result">
          <div className="show-1023">
            <button
              type="button"
              className="theme-btn toggle-filters "
              data-bs-toggle="offcanvas"
              data-bs-target="#filter-sidebar"
            >
              <span className="icon icon-filter"></span> Filter
            </button>
          </div>
          {/* Collapsible sidebar button */}

          <div className="text">
            Show <strong>{content?.length}</strong> jobs
          </div>
        </div>
        {/* End show-result */}

        <div className="sort-by">
          {keyword !== "" ||
            location !== "" ||
            destination?.min !== 0 ||
            destination?.max !== 100 ||
            category !== "" ||
            jobType?.length !== 0 ||
            datePosted !== "" ||
            experience?.length !== 0 ||
            salary?.min !== 0 ||
            salary?.max !== 20000 ||
            tag !== "" ||
            sort !== "" ||
            perPage.start !== 0 ||
            perPage.end !== 0 ? (
            <button
              onClick={clearAll}
              className="btn btn-danger text-nowrap me-2"
              style={{ minHeight: "45px", marginBottom: "15px" }}
            >
              Clear All
            </button>
          ) : undefined}

          <select
            value={sort}
            className="chosen-single form-select"
            onChange={sortHandler}
          >
            <option value="">Sort by (default)</option>
            <option value="relevance">🎯 Best Match</option>
            <option value="match-score-desc">📊 Highest Match Score</option>
            <option value="salary-desc">💰 Highest Salary</option>
            <option value="salary-asc">💸 Lowest Salary</option>
            <option value="asc">📅 Newest</option>
            <option value="des">📄 Oldest</option>
          </select>
          {/* End select */}

          <select
            onChange={perPageHandler}
            className="chosen-single form-select ms-3 "
            value={JSON.stringify(perPage)}
          >
            <option
              value={JSON.stringify({
                start: 0,
                end: 0,
              })}
            >
              All
            </option>
            <option
              value={JSON.stringify({
                start: 0,
                end: 20,
              })}
            >
              20 per page
            </option>
            <option
              value={JSON.stringify({
                start: 0,
                end: 25,
              })}
            >
              25 per page
            </option>
            <option
              value={JSON.stringify({
                start: 0,
                end: 30,
              })}
            >
              30 per page
            </option>
          </select>
          {/* End select */}
        </div>
      </div>
      {/* End top filter bar box */}
      <div className="row ">{content}</div>
      {/* <!-- List Show More --> */}
      <div className="ls-show-more">
        <p>Show 36 of 497 Jobs</p>
        <div className="bar">
          <span className="bar-inner" style={{ width: "40%" }}></span>
        </div>
        <button className="show-more">Show More</button>
      </div>
    </>
  );
};

export default FilterJobsBox;
