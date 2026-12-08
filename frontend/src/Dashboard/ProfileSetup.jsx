
import { useEffect, useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createProfile, getProfile, updateProfile } from "../api/profileApi";
import "./dashboard.css";

const blankEducation = (id) => ({
    id,
    university: "",
    degree: "",
    major: "",
    gpa: "",
    startDate: "",
    graduationDate: ""
});

const blankWorkExperience = (id) => ({
    id,
    company: "",
    jobTitle: "",
    location: "",
    startDate: "",
    endDate: "",
    currentlyWorking: false,
    description: ""
});

export default function ProfileSetup({ editing = false }) {
    const navigate = useNavigate();
    const nextId = useRef(3);

    const [form, setForm] = useState({
        preferredName: "",
        phoneNumber: "",
        applicationEmail: "",
        street: "",
        apartment: "",
        city: "",
        state: "",
        zipCode: "",
        country: "",
        skills: "",
        linkedin: "",
        github: "",
        portfolio: "",
        authorizedToWork: "",
        requiresSponsorship: "",
        willingToRelocate: ""
    });

    const [educations, setEducations] = useState([
        blankEducation(1)
    ]);

    const [workExperiences, setWorkExperiences] = useState([
        blankWorkExperience(2)
    ]);

    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(editing);
    const [loaded, setLoaded] = useState(!editing);

    useEffect(() => {
        if (!editing) return;
        let active = true;

        async function loadProfile() {
            try {
                const profile = await getProfile();
                if (!active) return;
                const contact = profile.contactInformation ?? {};
                const address = profile.address ?? {};
                const links = profile.professionalLinks ?? {};
                const eligibility = profile.workEligibility ?? {};
                const booleanValue = value => value == null ? "" : String(value);
                setForm({
                    preferredName: contact.preferredName ?? "",
                    phoneNumber: contact.phoneNumber ?? "",
                    applicationEmail: contact.applicationEmail ?? "",
                    street: address.street ?? "",
                    apartment: address.apartment ?? "",
                    city: address.city ?? "",
                    state: address.state ?? "",
                    zipCode: address.zipCode ?? "",
                    country: address.country ?? "",
                    skills: (profile.skills ?? []).join(", "),
                    linkedin: links.linkedin ?? "",
                    github: links.github ?? "",
                    portfolio: links.portfolio ?? "",
                    authorizedToWork: booleanValue(eligibility.authorizedToWork),
                    requiresSponsorship: booleanValue(eligibility.requiresSponsorship),
                    willingToRelocate: booleanValue(eligibility.willingToRelocate)
                });
                let id = 1;
                setEducations((profile.education ?? []).map(item => ({
                    ...blankEducation(id++), ...item,
                    gpa: item.gpa ?? "",
                    startDate: item.startDate ?? "",
                    graduationDate: item.graduationDate ?? ""
                })));
                setWorkExperiences((profile.workExperience ?? []).map(item => ({
                    ...blankWorkExperience(id++), ...item,
                    location: item.location ?? "",
                    startDate: item.startDate ?? "",
                    endDate: item.endDate ?? "",
                    description: item.description ?? ""
                })));
                nextId.current = id;
                setLoaded(true);
            } catch (error) {
                if (!active) return;
                if (error.status === 401) navigate("/login", { replace: true });
                else if (error.status === 404) navigate("/profile/setup", { replace: true });
                else setError(error.message);
            } finally {
                if (active) setLoading(false);
            }
        }

        loadProfile();
        return () => { active = false; };
    }, [editing, navigate]);

    // General profile fields
    function handleChange(e) {
        const { name, value } = e.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    // Education functions
    function addEducation() {
        const id = nextId.current++;
        setEducations(previous => [
            ...previous,
            blankEducation(id)
        ]);
    }

    function removeEducation(id) {
        setEducations(previous =>
            previous.filter(education => education.id !== id)
        );
    }

    function updateEducation(id, field, value) {
        setEducations(previous =>
            previous.map(education =>
                education.id === id
                    ? { ...education, [field]: value }
                    : education
            )
        );
    }

    // Work experience functions
    function addWorkExperience() {
        const id = nextId.current++;
        setWorkExperiences(previous => [
            ...previous,
            blankWorkExperience(id)
        ]);
    }

    function removeWorkExperience(id) {
        setWorkExperiences(previous =>
            previous.filter(work => work.id !== id)
        );
    }

    function updateWorkExperience(id, field, value) {
        setWorkExperiences(previous =>
            previous.map(work =>
                work.id === id
                    ? { ...work, [field]: value }
                    : work
            )
        );
    }

    function toBoolean(value) {
        if (value === "") return null;
        return value === "true";
    }

    // Submit profile to backend
    async function handleSubmit(e) {
        e.preventDefault();
        if (saving || !loaded) return;
        setError("");

        // Ignore completely empty education entries
        const filledEducations = educations.filter(education =>
            education.university.trim() ||
            education.degree.trim() ||
            education.major.trim() ||
            education.gpa !== "" ||
            education.startDate ||
            education.graduationDate
        );

        // Validate education entries
        for (const education of filledEducations) {
            if (
                !education.university.trim() ||
                !education.degree.trim() ||
                !education.major.trim()
            ) {
                setError(
                    "Each education entry needs a university, degree, and major."
                );
                return;
            }
        }

        // Ignore completely empty work entries
        const filledWorkExperiences = workExperiences.filter(work =>
            work.company.trim() ||
            work.jobTitle.trim() ||
            work.location.trim() ||
            work.startDate ||
            work.endDate ||
            work.currentlyWorking ||
            work.description.trim()
        );

        // Validate work entries
        for (const work of filledWorkExperiences) {
            if (!work.company.trim() || !work.jobTitle.trim()) {
                setError(
                    "Each work experience needs a company and job title."
                );
                return;
            }
        }

        // Convert React form state into the backend schema
        const profile = {
            contactInformation: {
                preferredName: form.preferredName,
                phoneNumber: form.phoneNumber,
                applicationEmail: form.applicationEmail || null
            },

            address: {
                street: form.street,
                apartment: form.apartment,
                city: form.city,
                state: form.state,
                zipCode: form.zipCode,
                country: form.country
            },

            education: filledEducations.map(education => ({
                university: education.university,
                degree: education.degree,
                major: education.major,
                gpa: education.gpa === ""
                    ? null
                    : Number(education.gpa),
                startDate: education.startDate || null,
                graduationDate: education.graduationDate || null
            })),

            workExperience: filledWorkExperiences.map(work => ({
                company: work.company,
                jobTitle: work.jobTitle,
                location: work.location || null,
                startDate: work.startDate || null,
                endDate: work.currentlyWorking
                    ? null
                    : work.endDate || null,
                currentlyWorking: work.currentlyWorking,
                description: work.description || null
            })),

            skills: form.skills
                .split(",")
                .map(skill => skill.trim())
                .filter(Boolean),

            professionalLinks: {
                linkedin: form.linkedin,
                github: form.github,
                portfolio: form.portfolio
            },

            workEligibility: {
                authorizedToWork: toBoolean(form.authorizedToWork),
                requiresSponsorship: toBoolean(form.requiresSponsorship),
                willingToRelocate: toBoolean(form.willingToRelocate)
            }
        };

        setSaving(true);

        try {
            if (editing) await updateProfile(profile);
            else await createProfile(profile);
            navigate(editing ? "/profile" : "/dashboard", { replace: true });
        } catch (error) {
            if (error.status === 401) navigate("/login", { replace: true });
            else setError(error.message);
        } finally {
            setSaving(false);
        }
    }

    // Reusable input for general profile fields
    function input(label, name, type = "text") {
        return (
            <div key={name} className="field">
                <label htmlFor={name}>{label}</label>
                <input
                    id={name}
                    name={name}
                    type={type}
                    value={form[name]}
                    onChange={handleChange}
                />
            </div>
        );
    }

    // Reusable input for education and work entries
    function entryInput(
        group, item, label, name, update, type = "text"
    ) {
        const inputId = `${group}-${item.id}-${name}`;

        return (
            <div key={name} className="field">
                <label htmlFor={inputId}>{label}</label>
                <input
                    id={inputId}
                    type={type}
                    step={type === "number" ? "0.01" : undefined}
                    value={item[name]}
                    onChange={e =>
                        update(item.id, name, e.target.value)
                    }
                />
            </div>
        );
    }

    function yesNoInput(label, name) {
        return (
            <div key={name} className="field">
                <label htmlFor={name}>{label}</label>
                <select
                    id={name}
                    name={name}
                    value={form[name]}
                    onChange={handleChange}
                >
                    <option value="">Not answered</option>
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                </select>
            </div>
        );
    }

    if (loading || !loaded) return (
        <div className="app-shell">
            <header className="app-header">
                <Link to="/dashboard" className="site-logo">Prefill</Link>
            </header>
            <main className="app-main">
                <Link to="/profile" className="back-link">&larr; Back to Profile</Link>
                <h1 className="page-title">Edit Your Profile</h1>
                <div className="card" style={{ marginTop: 24 }}>
                    {loading
                        ? <p role="status" className="status-text">Loading profile...</p>
                        : <p role="alert" className="error-text" style={{ margin: 0 }}>{error}</p>}
                </div>
            </main>
        </div>
    );

    return (
        <div className="app-shell">
            <header className="app-header">
                <Link to="/dashboard" className="site-logo">Prefill</Link>
            </header>

            <main className="app-main">
                <Link to={editing ? "/profile" : "/dashboard"} className="back-link">
                    &larr; {editing ? "Cancel editing" : "Back to Dashboard"}
                </Link>

                <div className="page-header">
                    <h1 className="page-title">{editing ? "Edit Your Profile" : "Create Your Profile"}</h1>
                </div>

                <form onSubmit={handleSubmit} className="profile-form">

                    <section className="form-section">
                        <h2 className="form-section-title">Contact Information</h2>
                        <div className="form-grid">
                            {input("Preferred Name", "preferredName")}
                            {input("Phone Number", "phoneNumber", "tel")}
                            {input("Application Email", "applicationEmail", "email")}
                        </div>
                    </section>

                    <section className="form-section">
                        <h2 className="form-section-title">Address</h2>
                        <div className="form-grid">
                            {input("Street Address", "street")}
                            {input("Apartment", "apartment")}
                            {input("City", "city")}
                            {input("State", "state")}
                            {input("ZIP Code", "zipCode")}
                            {input("Country", "country")}
                        </div>
                    </section>

                    <section className="form-section">
                        <h2 className="form-section-title">Education</h2>

                        {educations.map((education, index) => (
                            <fieldset key={education.id} className="entry">
                                <legend>Education {index + 1}</legend>

                                <div className="form-grid">
                                    {entryInput(
                                        "education", education,
                                        "University", "university",
                                        updateEducation
                                    )}

                                    {entryInput(
                                        "education", education,
                                        "Degree", "degree",
                                        updateEducation
                                    )}

                                    {entryInput(
                                        "education", education,
                                        "Major", "major",
                                        updateEducation
                                    )}

                                    {entryInput(
                                        "education", education,
                                        "GPA", "gpa",
                                        updateEducation, "number"
                                    )}

                                    {entryInput(
                                        "education", education,
                                        "Start Date", "startDate",
                                        updateEducation, "month"
                                    )}

                                    {entryInput(
                                        "education", education,
                                        "Graduation Date", "graduationDate",
                                        updateEducation, "month"
                                    )}
                                </div>

                                <div className="entry-actions">
                                    <button
                                        type="button"
                                        className="btn btn-text"
                                        onClick={() =>
                                            removeEducation(education.id)
                                        }
                                    >
                                        Remove Education
                                    </button>
                                </div>
                            </fieldset>
                        ))}

                        <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={addEducation}
                        >
                            + Add Education
                        </button>
                    </section>

                    <section className="form-section">
                        <h2 className="form-section-title">Work Experience</h2>

                        {workExperiences.map((work, index) => (
                            <fieldset key={work.id} className="entry">
                                <legend>Work Experience {index + 1}</legend>

                                <div className="form-grid">
                                    {entryInput(
                                        "work", work,
                                        "Company", "company",
                                        updateWorkExperience
                                    )}

                                    {entryInput(
                                        "work", work,
                                        "Job Title", "jobTitle",
                                        updateWorkExperience
                                    )}

                                    {entryInput(
                                        "work", work,
                                        "Location", "location",
                                        updateWorkExperience
                                    )}

                                    {entryInput(
                                        "work", work,
                                        "Start Date", "startDate",
                                        updateWorkExperience, "month"
                                    )}

                                    {!work.currentlyWorking && entryInput(
                                        "work", work,
                                        "End Date", "endDate",
                                        updateWorkExperience, "month"
                                    )}

                                    <div className="field field-full checkbox-field">
                                        <label>
                                            <input
                                                type="checkbox"
                                                checked={work.currentlyWorking}
                                                onChange={e =>
                                                    updateWorkExperience(
                                                        work.id,
                                                        "currentlyWorking",
                                                        e.target.checked
                                                    )
                                                }
                                            />
                                            I currently work here
                                        </label>
                                    </div>

                                    <div className="field field-full">
                                        <label htmlFor={`description-${work.id}`}>
                                            Description
                                        </label>
                                        <textarea
                                            id={`description-${work.id}`}
                                            value={work.description}
                                            onChange={e =>
                                                updateWorkExperience(
                                                    work.id,
                                                    "description",
                                                    e.target.value
                                                )
                                            }
                                        />
                                    </div>
                                </div>

                                <div className="entry-actions">
                                    <button
                                        type="button"
                                        className="btn btn-text"
                                        onClick={() =>
                                            removeWorkExperience(work.id)
                                        }
                                    >
                                        Remove Work Experience
                                    </button>
                                </div>
                            </fieldset>
                        ))}

                        <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={addWorkExperience}
                        >
                            + Add Work Experience
                        </button>
                    </section>

                    <section className="form-section">
                        <h2 className="form-section-title">Skills</h2>
                        {input("Skills (comma-separated)", "skills")}
                    </section>

                    <section className="form-section">
                        <h2 className="form-section-title">Professional Links</h2>
                        <div className="form-grid">
                            {input("LinkedIn", "linkedin", "url")}
                            {input("GitHub", "github", "url")}
                            {input("Portfolio", "portfolio", "url")}
                        </div>
                    </section>

                    <section className="form-section">
                        <h2 className="form-section-title">Work Eligibility</h2>
                        <div className="form-grid">
                            {yesNoInput(
                                "Authorized to Work", "authorizedToWork"
                            )}
                            {yesNoInput(
                                "Requires Sponsorship", "requiresSponsorship"
                            )}
                            {yesNoInput(
                                "Willing to Relocate", "willingToRelocate"
                            )}
                        </div>
                    </section>

                    <div className="form-footer">
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                            {saving ? "Saving..." : "Save Profile"}
                        </button>

                        {error && <p role="alert" className="error-text">{error}</p>}
                    </div>

                </form>
            </main>
        </div>
    );
}
