import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Filter, ArrowLeft, Loader2 } from "lucide-react";
import { useStore } from "../store/useStore";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";

export function Clients() {
  const { clients, sessions } = useStore();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredClients = clients.filter(client => 
    client.status !== 'Class Attendee' &&
    (client.mother_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.baby_name?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">Clients</h1>
          <p className="text-stone-500 mt-1">Manage all your client profiles and histories.</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4 bg-white p-4 rounded-2xl border border-stone-100 shadow-sm">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
              <Input 
                placeholder="Search mother or baby name..." 
                className="pl-9 bg-stone-50 border-transparent focus-visible:bg-white"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button variant="outline" className="gap-2 w-full sm:w-auto">
              <Filter className="h-4 w-4" /> Filter
            </Button>
          </div>

          <div className="rounded-2xl border border-stone-100 bg-white shadow-sm overflow-hidden">
            <Table>
              <TableHeader className="bg-stone-50/50">
                <TableRow>
                  <TableHead className="w-[200px]">Parent Name</TableHead>
                  <TableHead>Baby Name</TableHead>
                  <TableHead>Phone Number</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Homevisit Address</TableHead>
                  <TableHead>EDD</TableHead>
                  <TableHead>Issue</TableHead>
                  <TableHead>Service Type</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredClients.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="h-24 text-center text-stone-500">
                      No clients found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredClients.map((client) => (
                    <TableRow 
                      key={client.id} 
                      className="cursor-pointer hover:bg-rose-50/30 transition-colors"
                      onClick={() => navigate(`/clients/${client.id}`)}
                    >
                      <TableCell className="font-medium text-stone-900">{client.mother_name}</TableCell>
                      <TableCell className="text-stone-600">{client.baby_name || "-"}</TableCell>
                      <TableCell className="text-stone-500">{client.phone}</TableCell>
                      <TableCell className="text-stone-500">{client.email || "-"}</TableCell>
                      <TableCell className="text-stone-500 truncate max-w-[200px]">{client.address || "-"}</TableCell>
                      <TableCell className="text-stone-500">{client.edd_date || "-"}</TableCell>
                      <TableCell className="text-stone-600">{client.issue}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="bg-stone-100 text-stone-700 font-medium">
                          {client.service_type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={client.status === "Active" ? "success" : "default"}>
                          {client.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
    </div>
  );
}
