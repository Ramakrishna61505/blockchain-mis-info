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
    <div className="min-h-screen bg-[#111111] flex items-center justify-center p-4 font-sans">
      <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-8 max-w-lg w-full space-y-5">
        <span className="inline-block px-2.5 py-1 rounded-md bg-[#B5C200] text-[#111111] text-[11px] font-bold uppercase tracking-wider">
          Access Control • Root Only
        </span>

        <h2 className="font-display text-xl font-medium text-[#F2F2F2] tracking-[-0.03em]">
          {props.page || "Root Administrator Required"}
        </h2>

        <p className="text-xs text-[#9A9B94] leading-relaxed">
          This action requires the <strong className="text-[#F2F2F2]">Ethereum contract administrator wallet (Account 0)</strong>. Your currently connected account is classified as an evaluator or unprivileged address.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={handleSwitchAccount}
            type="button"
            className="bg-[#B5C200] hover:bg-[#C7D600] text-[#111111] font-bold py-2.5 px-4 rounded-lg text-xs transition-colors cursor-pointer"
          >
            Switch Wallet in MetaMask
          </button>
          <Link
            to="/"
            className="bg-[#0B0B0B] hover:bg-[#1C1D18] border-[1.5px] border-[#B5C200] text-[#F2F2F2] font-bold py-2.5 px-4 rounded-lg text-xs transition-colors"
          >
            Return to Workspace
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminOnly;
