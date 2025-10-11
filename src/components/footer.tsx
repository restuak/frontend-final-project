import Link from "next/link";
import Image from "next/image";
import { FaFacebookF, FaInstagram, FaTwitter } from "react-icons/fa";

export default function Footer() {
  return (
    <footer
      className="w-full bg-[#25171A] border-t border-[#ffffff] mt-0 relative"
      style={{
        borderTopLeftRadius: "30% 15%",
        borderTopRightRadius: "30% 15%",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 pt-12 pb-6 flex flex-col items-center text-sm text-white">
        {/* Logo & tagline */}
        <div className="flex flex-col items-center text-center mb-10">
          <Image
            src="/restify_logo2.png"
            alt="Restify Logo"
            width={100}
            height={100}
            className="mb-3"
          />
          <p className="max-w-xs">
            Discover and book the best stays at the best prices.
          </p>
        </div>

        {/* Links Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full text-center justify-center">
          {/* Company */}
          <div className="flex flex-col items-center">
            <h3 className="font-semibold mb-3">COMPANY</h3>
            <ul className="space-y-2">
              <li>
                <Link href="#">About Us</Link>
              </li>
              <li>
                <Link href="#">Careers</Link>
              </li>
              <li>
                <Link href="#">Blog</Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div className="flex flex-col items-center">
            <h3 className="font-semibold mb-3">SUPPORT</h3>
            <ul className="space-y-2">
              <li>
                <Link href="#">Help Center</Link>
              </li>
              <li>
                <Link href="#">Terms & Conditions</Link>
              </li>
              <li>
                <Link href="#">Privacy Policy</Link>
              </li>
            </ul>
          </div>

          {/* Follow Us */}
          <div className="flex flex-col items-center">
            <h3 className="font-semibold mb-3">FOLLOW US</h3>
            <div className="flex justify-center gap-4">
              <Link href="#">
                <FaFacebookF className="text-lg hover:text-gray-300" />
              </Link>
              <Link href="#">
                <FaInstagram className="text-lg hover:text-gray-300" />
              </Link>
              <Link href="#">
                <FaTwitter className="text-lg hover:text-gray-300" />
              </Link>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="text-center py-6 border-t border-[#ffffff] mt-8 w-full text-xs">
          © {new Date().getFullYear()} RESTIFY. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
}
