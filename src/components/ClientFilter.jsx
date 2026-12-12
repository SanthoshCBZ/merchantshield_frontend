import { useGetClientsQuery } from "../api";

export default function ClientFilter({ value, onChange, allowAll = true }) {
  const { data } = useGetClientsQuery();
  const clients = data?.clients || [];
  return (
    <label className="client-filter">
      <span>Client</span>
      <select value={value || ""} onChange={(event) => onChange(event.target.value)}>
        {allowAll ? <option value="">All clients</option> : null}
        {clients.map((client) => (
          <option key={client.id} value={client.id}>
            {client.name}
          </option>
        ))}
      </select>
    </label>
  );
}
