"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CityPropsParams } from "@/interface/property.types";

import { FilterForm } from "./components/filterForm";
import { useFilterOptions } from "./hooks/useFilterOptions";

const DESKTOP_CONTAINER_CLASSES =
  "hidden sm:block col-span-1 space-y-6 bg-white rounded-2xl p-5 shadow-sm border border-[#F2E3E7]";
const MOBILE_BUTTON_CLASSES =
  "bg-[#FF5841] text-white font-semibold py-2 px-5 rounded-full shadow-md";
const MOBILE_DIALOG_CLASSES =
  "bg-white/95 backdrop-blur-md border border-[#F2E3E7] shadow-lg rounded-2xl max-w-[90%] w-full mx-auto mt-4 sm:max-w-md p-5 overflow-y-auto max-h-[85vh] flex flex-col items-center";

export default function SearchFilters(props: CityPropsParams) {
  const [open, setOpen] = useState(false);
  const options = useFilterOptions();

  return (
    <>
      <aside className={DESKTOP_CONTAINER_CLASSES}>
        <h2 className="font-bold text-lg text-[#25171A]">Filter</h2>
        <FilterForm {...props} options={options} />
      </aside>

      <div className="sm:hidden flex justify-center">
        <Button onClick={() => setOpen(true)} className={MOBILE_BUTTON_CLASSES}>
          Open Filters
        </Button>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className={MOBILE_DIALOG_CLASSES}>
            <DialogHeader className="sticky top-0 bg-white/90 w-full text-center z-10 pb-2 border-b border-gray-200">
              <DialogTitle className="text-center text-lg font-bold text-[#25171A]">
                Filters
              </DialogTitle>
            </DialogHeader>

            <div className="w-full mt-4">
              <FilterForm {...props} options={options} />
              <Button
                onClick={() => setOpen(false)}
                className="mt-4 w-full bg-[#FF5841] text-white font-semibold rounded-xl py-2"
              >
                Apply Filters
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
