export default function FleetManagementLayout({ children }: { children: React.ReactNode }) {
    return( 
    <div className="flex flex-row h-screen w-screen bg-black text-white ">
        <aside className="w-1/4 bg-gray-900 p-6">
        <h1 className="text-yellow-500 text-2xl font-bold mb-6">OPERATIONS</h1>
        <nav className="space-y-4">
            <a href="/fleet-directory" className="block text-yellow-500 font-semibold">Fleet Directory</a> 
            <a href="/driver-management" className="block text-gray-400 hover:text-white">Driver Management</a>
            <a href="#" className="block text-gray-400 hover:text-white">Maintenance</a>
            <a href="#" className="block text-gray-400 hover:text-white">Scheduling</a>
        </nav>
        <div className="mt-10">
          <button className="w-full bg-yellow-500 text-black py-2 rounded font-semibold hover:bg-yellow-600">Register Driver</button>
        </div>
        <div className="mt-6 space-y-2 text-sm text-gray-400">
          <a href="#" className="block hover:text-white">Support</a>
          <a href="#" className="block hover:text-white">Sign Out</a>
        </div>
      </aside> 
      {children}
    </div>
    )
}