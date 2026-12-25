import { about, activities } from "@/lib/constants";

export function OutsideWork() {
  return (
    <section aria-labelledby="outside-title" className="page grid gap-10 pb-24 sm:pb-32 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
      <div>
        <h2 id="outside-title" className="heading">Outside work</h2>
        <p className="mt-5 max-w-[30rem] text-lg">{about.outsideWork}</p>
        <p className="mt-4 text-muted">
          I speak {about.spokenLanguages.map(({ name, level }) => `${name} (${level})`).join(" and ")}.
        </p>
      </div>
      <ul className="space-y-8 lg:pt-3">
        {activities.map((activity) => (
          <li key={activity.title}>
            <h3 className="subheading">{activity.title}</h3>
            <p className="text-base text-muted">{activity.date}</p>
            <p className="mt-2 max-w-[42rem]">{activity.description}</p>
            {activity.repoLink && (
              <a href={activity.repoLink} target="_blank" rel="noreferrer" className="inline-link mt-1 inline-flex min-h-8 items-center">
                View the {activity.title} code
              </a>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
