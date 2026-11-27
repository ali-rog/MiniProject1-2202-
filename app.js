class Course {
    constructor(data) {
        this.code = data.code ?? data.id ?? "";
        this.title = data.title ?? "";
        this.department = data.department ?? "";
        this.level = Number(data.level ?? 0);
        this.credits = Number(data.credits ?? 0);
        this.instructor = data.instructor ?? "";
        this.semester = data.semester ?? "";
        this.description = data.description ?? "";
    }
    get displayLabel(){
        return `${this.code} - ${this.title}`;
    }

    formatDetailsText(){
        return `${this.displayLabel} | ${this.department} | Level: ${this.level} | Credits: ${this.credits} | Instructor: ${this.instructor || "N/A"} | Semester: ${this.semester || "N/A"}`;
    }


}

const courseFileInput = document.getElementById("courseFileInput");
const errorMessage = document.getElementById("errorMessage");








let allCourses = [];

function setError(message){
    errorMessage.textContent = message;
}

function parseCoursesData(data){
    if (!Array.isArray(data)) {
        throw new Error("Invalid data format: Expected an array of courses.");
    }
    return data
        .filter((item) => item !== null && typeof item === "object" && !Array.isArray(item))
        .map((item) => new Course(item));
}

async function handleCourseFileChange(event) {
    const file = event.target.files?.[0];
    setError(""); // Clear previous error message

    if (!file) {
        return;
    }

    try{
        const fileText = await file.text();
        const parsedJson = JSON.parse(fileText);
        allCourses = parseCoursesData(parsedJson);
        populateFilters(allCourses);
        renderCourseList(allCourses);
        
    }
    catch(error){
        allCourses = [];
        setError(`Error loading courses: ${error.message}`);
    }
}

courseFileInput.addEventListener("change" , handleCourseFileChange);







const departmentFilter = document.getElementById("departmentFilter");
const levelFilter = document.getElementById("levelFilter");
const creditsFilter = document.getElementById("creditsFilter");
const instructorFilter = document.getElementById("instructorFilter");
const sortSelect = document.getElementById("sortSelect");
const courseList = document.getElementById("courseList");
const courseDetails = document.getElementById("courseDetails");

function populateSelectOptions(selectElement, values, defaultLabel){
    selectElement.innerHTML = "";

    const defaultOption = document.createElement("option");
    defaultOption.value = defaultLabel;
    defaultOption.textContent = defaultLabel;
    selectElement.appendChild(defaultOption);

    const uniqueValues = [...new Set(values.filter((v) => v !== null && v!== undefined &&v !== "" && v !== 0 && !Number.isNaN(v)))].sort();
    uniqueValues.forEach((value) => {
        const option = document.createElement("option");
        option.value = String(value);
        option.textContent = String(value);
        selectElement.appendChild(option);
    })
} 

function populateFilters(courses){
    populateSelectOptions(departmentFilter, courses.map((c) => c.department), "All");
    populateSelectOptions(levelFilter, courses.map((c) => c.level), "All");
    populateSelectOptions(creditsFilter, courses.map((c) => c.credits), "All");
    populateSelectOptions(instructorFilter, courses.map((c) => c.instructor), "All");
}

function renderCourseList(courses){
    courseList.innerHTML = "";

    if(courses.length === 0){
        const emptyItem = document.createElement("li");
        emptyItem.textContent = "No courses available.";
        courseList.appendChild(emptyItem);
        return;
    }

    courses.forEach((course) => {
        const item = document.createElement("li");
        item.textContent = `${course.code} - ${course.title}`;
        item.addEventListener("click", () => {
            renderCourseDetails(course);
        });
        courseList.appendChild(item);
    })
}








function populateSortOptions(){
    const sortOptions = [
        {value: "none", label: "None"},
        {value: "id-asc", label: "Course ID (A-Z)"},
        {value: "id-desc", label: "Course ID (Z-A)"},
        {value: "title-asc", label: "Title (A-Z)"},
        {value: "title-desc", label: "Title (Z-A)"},
        {value: "semester-asc", label: "Semester (Earliest First)"},
    {value: "semester-desc", label: "Semester (Latest First)"}
    ];

    sortSelect.innerHTML = "";
    sortOptions.forEach((opt) =>{
        const option = document.createElement("option");
        option.value = opt.value;
        option.textContent = opt.label;
        sortSelect.appendChild(option);
    });
}

function parseSemesterOrder(semStr){
    if(!semStr) return Number.POSITIVE_INFINITY;

    const termOrder = {
        winter: 1,
        spring: 2,
        summer: 3,
        fall: 4,
        autumn: 4
    };

    const parts = String(semStr).trim().split(/\s+/);
    if(parts.length === 2){
        const term = parts[0].toLowerCase();
        const year = Number(parts[1]);
        if(!Number.isNaN(year) && termOrder[term] !== undefined){
            return year * 10 + termOrder[term];
        }
    }

    const parsedTime = Date.parse(semStr);
    if(!Number.isNaN(parsedTime)){
        return parsedTime;
    }

    return String(semStr).toLowerCase();
}


function renderCourseDetails(course){
    courseDetails.innerHTML = "";

    const heading = document.createElement("h3");
    heading.textContent = `${course.code} - ${course.title}`;

    const meta = document.createElement("p");
    meta.textContent = `Department: ${course.department} |  Level: ${course.level}  | Credits: ${course.credits}`;

    const instructorSemester = document.createElement("p");
    instructorSemester.textContent = `Instructor: ${course.instructor} | Semester: ${course.semester}`;

    const description = document.createElement("p");
    description.textContent = course.description || "No description available.";

    courseDetails.append(heading, meta, instructorSemester, description);
}

function getFilteredAndSortedCourses(){
    const department = departmentFilter.value;
    const level = levelFilter.value;
    const credits = creditsFilter.value;
    const instructor = instructorFilter.value;
    const sortBy = sortSelect.value;

    const filtered = allCourses.filter((course) => {
        if(department !== "All" && course.department !== department) return false;
        if(level != "All" && String(course.level) !== level) return false;
        if(credits != "All" && String(course.credits) !== credits) return false;
        if(instructor !== "All" && course.instructor !== instructor) return false;
        return true;
    });

    const sorted = [...filtered];
    if(sortBy === "id-asc"){
        sorted.sort((a, b) => a.code.localeCompare(b.code, undefined, {numeric: true}));
    }
    else if(sortBy === "id-desc"){
        sorted.sort((a, b) => b.code.localeCompare(a.code, undefined, {numeric: true}));
    }
    else if(sortBy === "title-asc"){
        sorted.sort((a, b) => a.title.localeCompare(b.title));
    }
    else if(sortBy === "title-desc"){
        sorted.sort((a, b) => b.title.localeCompare(a.title));
    }
    else if(sortBy === "semester-asc"){
        sorted.sort((a,b) =>{
            const aOrder = parseSemesterOrder(a.semester);
            const bOrder = parseSemesterOrder(b.semester);
            if(typeof aOrder === "number" && typeof bOrder === "number"){
                return aOrder - bOrder;
            }
            return String(aOrder).localeCompare(String(bOrder));
        })
    }
    else if(sortBy === "semester-desc"){
        sorted.sort((a,b) =>{
            const aOrder = parseSemesterOrder(a.semester);
            const bOrder = parseSemesterOrder(b.semester);
            if(aOrder === Number.POSITIVE_INFINITY && bOrder === Number.POSITIVE_INFINITY)return 0;
            if(aOrder === Number.POSITIVE_INFINITY)return 1;
            if(bOrder === Number.POSITIVE_INFINITY)return -1;
            if(typeof aOrder === "number" && typeof bOrder === "number"){
                return bOrder - aOrder;
            }
            return String(bOrder).localeCompare(String(aOrder));
        })
    }
    return sorted;
}

function updateCourseList(){
    const visibleCourses = getFilteredAndSortedCourses();
    renderCourseList(visibleCourses);
}

[departmentFilter, levelFilter, creditsFilter, instructorFilter, sortSelect].forEach((control) => {
    control.addEventListener("change", updateCourseList);
});

populateSortOptions();