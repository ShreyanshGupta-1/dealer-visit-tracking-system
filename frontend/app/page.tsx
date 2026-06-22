export default function Home() {
  return (
    <div className="min-h-screen bg-blue-700 flex items-center justify-center relative overflow-hidden">

      {/* Background Shapes */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-600 rounded-full opacity-40 -translate-x-40 -translate-y-40"></div>
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-blue-800 rounded-full opacity-30 translate-x-40 translate-y-40"></div>

      {/* Login Card */}
      <div className="w-full max-w-md px-8">

        {/* Company Name */}
        <h1 className="text-center text-white text-4xl font-bold mb-10">
          S N G
        </h1>

        {/* Email */}
        <input
          type="email"
          placeholder="Username"
          className="w-full p-4 mb-5 bg-transparent border-2 border-white text-white placeholder-white rounded-md outline-none"
        />

        {/* Password */}
        <input
          type="password"
          placeholder="Password"
          className="w-full p-4 mb-6 bg-transparent border-2 border-white text-white placeholder-white rounded-md outline-none"
        />

        {/* Login Button */}
        <button className="w-full bg-white text-blue-700 font-bold py-4 rounded-md shadow-lg hover:bg-gray-100 transition">
          LOGIN
        </button>

        {/* Forgot Password */}
        <p className="text-center text-white mt-5 cursor-pointer">
          Forgot password?
        </p>

      </div>
    </div>
  );
}