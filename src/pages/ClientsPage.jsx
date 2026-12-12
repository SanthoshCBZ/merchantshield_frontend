import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useGetClientsQuery } from "../api";
import { accuracyTone } from "../lib";

export default function ClientsPage() {
  const { data, isFetching } = useGetClientsQuery();
  const [find, setFind] = useState("");
  const [segment, setSegment] = useState("");
  const clients = data?.clients || [];
  const segments = [...new Set(clients.map((client) => client.segment).filter(Boolean))];
  const rows = useMemo(() => {
    const needle = find.trim().toLowerCase();
    return clients.filter((client) => {
      if (segment && client.segment !== segment) return false;
      if (!needle) return true;
      return `${client.name} ${client.segment}`.toLowerCase().includes(needle);
    });
  }, [clients, find, segment]);

  return (
    <div className="analysis">
      <header className="page-head">
        <div>
          <p className="eyebrow">Client angle</p>
          <h1>All clients</h1>
          <p>{isFetching ? "Loading…" : `${rows.length} clients with designed-field accuracy.`}</p>
        </div>
      </header>
      <div className="filters">
        <label>
          Find client
          <input value={find} onChange={(event) => setFind(event.target.value)} placeholder="HDFC, Cashfree, Axis…" />
        </label>
        <div className="chips">
          <button type="button" className={!segment ? "active" : ""} onClick={() => setSegment("")}>
            All segments
          </button>
          {segments.map((item) => (
            <button key={item} type="button" className={segment === item ? "active" : ""} onClick={() => setSegment(item)}>
              {item}
            </button>
          ))}
        </div>
      </div>
      <section className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Client</th>
                <th>Segment</th>
                <th>Accuracy</th>
                <th>Cases</th>
                <th>Compared</th>
                <th>Issues</th>
                <th>Miss</th>
                <th>Mismatch</th>
                <th>Formula</th>
                <th>Pending</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((client) => (
                <tr key={client.id}>
                  <td>
                    <Link to={`/clients/${client.id}`}>{client.name}</Link>
                    <small>{client.id}</small>
                  </td>
                  <td>{client.segment}</td>
                  <td>
                    <span className={`pill ${accuracyTone(client.accuracyPct, client.compared)}`}>{client.accuracyPct}%</span>
                  </td>
                  <td>{client.cases}</td>
                  <td>{client.compared}</td>
                  <td>{client.issues}</td>
                  <td>{client.miss}</td>
                  <td>{client.error}</td>
                  <td>{client.formulaFail}</td>
                  <td>{client.pending}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
