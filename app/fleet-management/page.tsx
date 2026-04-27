export default function FleetManagement() {
  return (
    <div className="flex h-screen w-screen bg-black text-white ">
      

      <main className="flex-1 p-8">
        <header className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold">Driver Fleet Management</h2>
          <button className="bg-yellow-500 text-black py-2 px-4 rounded font-semibold hover:bg-yellow-600">+ Add New Driver</button>
        </header>

        <section className="grid grid-cols-4 gap-4 mb-8">
          <div className="bg-gray-800 p-4 rounded-lg text-center">
            <h3 className="text-gray-400 text-sm">Available Now</h3>
            <p className="text-2xl font-bold text-white">124</p>
            <p className="text-green-500 text-sm">+12% vs LY</p>
          </div>
          <div className="bg-gray-800 p-4 rounded-lg text-center">
            <h3 className="text-gray-400 text-sm">Active Missions</h3>
            <p className="text-2xl font-bold text-white">318</p>
            <p className="text-yellow-500 text-sm">Live</p>
          </div>
          <div className="bg-gray-800 p-4 rounded-lg text-center">
            <h3 className="text-gray-400 text-sm">License Renewals Pending</h3>
            <p className="text-2xl font-bold text-white">08</p>
            <p className="text-red-500 text-sm">Critical</p>
          </div>
        </section>

        <section className="bg-gray-800 p-6 rounded-lg">
          <h3 className="text-xl font-bold mb-4">Driver Directory</h3>
          <table className="w-full text-left text-sm text-gray-400">
            <thead>
              <tr>
                <th className="py-2">Driver Profile</th>
                <th className="py-2">License Class</th>
                <th className="py-2">Status</th>
                <th className="py-2">Efficiency Index</th>
                <th className="py-2">Docs</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-gray-700">
                <td className="py-2">Sarah J. Miller</td>
                <td className="py-2">Class A</td>
                <td className="py-2 text-green-500">Active</td>
                <td className="py-2">94.2%</td>
                <td className="py-2 text-green-500">✔</td>
                <td className="py-2">...</td>
              </tr>
              <tr className="border-t border-gray-700">
                <td className="py-2">Marcus Thorne</td>
                <td className="py-2">Class B</td>
                <td className="py-2 text-yellow-500">On Road</td>
                <td className="py-2">98.5%</td>
                <td className="py-2 text-green-500">✔</td>
                <td className="py-2">...</td>
              </tr>
              <tr className="border-t border-gray-700">
                <td className="py-2">Liam Carter</td>
                <td className="py-2">Class A</td>
                <td className="py-2 text-red-500">Expired License</td>
                <td className="py-2">62.0%</td>
                <td className="py-2 text-red-500">✘</td>
                <td className="py-2">...</td>
              </tr>
            </tbody>
          </table>
        </section>

        <footer className="mt-8 text-sm text-gray-400">
          <p>Trux Industrial Core — Kinetic Precision OS v4.2.0</p>
        </footer>
      </main>
    </div>
  );
}