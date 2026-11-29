import React from "react";
import { Link } from "react-router-dom";

const AdminOnly = (props) => {
  const handleSwitchAccount = async () => {
    if (window.ethereum) {
      try {
        await window.ethereum.request({
          method: 'wallet_requestPermissions',
          params: [{ eth_accounts: {} }],
        });
        window.location.reload();
      } catch (err) {
        console.warn('User cancelled account switch:', err);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#040805] flex items-center justify-center p-4 font-mono">
      <div className="bg-[#0A120D] border border-[#163320] rounded-xl p-8 max-w-lg w-full space-y-5">
        <span className="inline-block px-2.5 py-1 rounded-md bg-[#22FF77] text-[#040805] text-[11px] font-bold uppercase tracking-wider">
          Access Control • Root Only
        </span>

        <h2 className="text-xl font-bold text-[#E6F4EA] tracking-[-0.02em]">
          {props.page || "Root Administrator Required"}
        </h2>

        <p className="text-xs text-[#7A9984] leading-relaxed">
          This action requires the <strong className="text-[#E6F4EA]">Ethereum contract administrator wallet (Account 0)</strong>. Your currently connected account is classified as an evaluator or unprivileged address.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={handleSwitchAccount}
            type="button"
            className="bg-[#22FF77] hover:bg-[#3DFF88] text-[#040805] font-bold py-2.5 px-4 rounded-lg text-xs transition-colors cursor-pointer"
          >
            Switch Wallet in MetaMask
          </button>
          <Link
            to="/"
            className="bg-[#0A120D] hover:bg-[#070D09] border-[1.5px] border-[#22FF77] text-[#E6F4EA] font-bold py-2.5 px-4 rounded-lg text-xs transition-colors"
          >
            Return to Workspace
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminOnly;
