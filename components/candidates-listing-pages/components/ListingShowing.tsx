import { useSelector } from "react-redux";
import candidatesData from "../../../data/candidates";

const ListingShowing = () => {
  const {
    keyword,
    location,
    destination,
    category,
    candidateGender,
    datePost,
    experiences,
    qualifications,
    perPage,
  } = useSelector((state: any) => state.candidateFilter) || {};

  // Apply the same filters as FilterTopBox to get accurate count
  const keywordFilter = (item: any) =>
    keyword !== ""
      ? item?.name?.toLowerCase().includes(keyword?.toLowerCase()) && item
      : item;

  const locationFilter = (item: any) =>
    location !== ""
      ? item?.location?.toLowerCase().includes(location?.toLowerCase()) && item
      : item;

  const destinationFilter = (item: any) => {
    // Since candidates have destination as {country, city}, we'll use location filter instead
    // This filter is essentially disabled for candidates as location filter handles it
    return item;
  };

  const categoryFilter = (item: any) =>
    category !== "" ? item?.category === category && item : item;

  const genderFilter = (item: any) =>
    candidateGender !== "" ? item?.gender === candidateGender && item : item;

  const datePostedFilter = (item: any) => {
    if (datePost === "") return item;
    const now = new Date();
    const itemDate = new Date(item.created_at);
    const diffTime = Math.abs(now.getTime() - itemDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (datePost === "1") return diffDays <= 1 && item;
    if (datePost === "7") return diffDays <= 7 && item;
    if (datePost === "14") return diffDays <= 14 && item;
    if (datePost === "30") return diffDays <= 30 && item;
    return item;
  };

  const experienceFilter = (item: any) =>
    experiences.length !== 0
      ? experiences.some((val: any) => val === item.experience) && item
      : item;

  const qualificationFilter = (item: any) =>
    qualifications.length !== 0
      ? qualifications.some((val: any) => val === item.qualification) && item
      : item;

  const filteredCandidates = candidatesData
    ?.filter(keywordFilter)
    ?.filter(locationFilter)
    ?.filter(destinationFilter)
    ?.filter(categoryFilter)
    ?.filter(genderFilter)
    ?.filter(datePostedFilter)
    ?.filter(experienceFilter)
    ?.filter(qualificationFilter);

  const totalCandidates = filteredCandidates?.length || 0;
  const showingCount = perPage?.end === 0 ? Math.min(10, totalCandidates) : Math.min(perPage?.end || 10, totalCandidates);
  const percentage = totalCandidates > 0 ? (showingCount / totalCandidates) * 100 : 0;

  return (
    <div className="ls-show-more">
      <p>Showing {showingCount} of {totalCandidates} Candidates</p>
      <div className="bar">
        <span className="bar-inner" style={{ width: `${percentage}%` }}></span>
      </div>
      <button className="show-more">Show More</button>
    </div>
  );
};

export default ListingShowing;
